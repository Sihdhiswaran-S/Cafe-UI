import { createStore, uid } from "./storage";
import { settingsStore, updateSettings, generateInviteCode } from "./settingsService";

export const adminsStore = createStore("cafe_admins", []);
export const sessionStore = createStore("cafe_admin_session", null);
const attemptsStore = createStore("cafe_login_attempts", {});

export const ROLE = { OWNER: "owner", STAFF: "staff" };

const MAX_ATTEMPTS = 5;
const LOCK_MS = 60 * 1000;
const SESSION_SHORT = 8 * 60 * 60 * 1000; // 8 hours
const SESSION_LONG = 30 * 24 * 60 * 60 * 1000; // 30 days ("remember me")

// ---------- helpers ----------
async function hash(password, salt) {
  const data = new TextEncoder().encode(salt + password);
  if (globalThis.crypto?.subtle) {
    const buf = await globalThis.crypto.subtle.digest("SHA-256", data);
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  return btoa(salt + password); // fallback (non-secure contexts)
}

export const normalizeEmail = (e) => String(e || "").trim().toLowerCase();
export const isValidEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalizeEmail(e));

export function passwordIssue(p) {
  if (p.length < 8) return "Use at least 8 characters.";
  if (!/[A-Za-z]/.test(p) || !/\d/.test(p)) return "Include at least one letter and one number.";
  return "";
}

// 0-4 score for the strength meter
export function passwordStrength(p) {
  let s = 0;
  if (p.length >= 8) s++;
  if (/[A-Z]/.test(p) && /[a-z]/.test(p)) s++;
  if (/\d/.test(p)) s++;
  if (/[^A-Za-z0-9]/.test(p) || p.length >= 12) s++;
  return s;
}

function startSession(adminId, remember) {
  sessionStore.set({ adminId, expiresAt: Date.now() + (remember ? SESSION_LONG : SESSION_SHORT) });
}

export function currentAdmin(session, admins) {
  if (!session || session.expiresAt < Date.now()) return null;
  return admins.find((a) => a.id === session.adminId) ?? null;
}

// ---------- public API ----------
export async function signUp({ name, email, password, confirm, cafeName = "", inviteCode = "" }) {
  const admins = adminsStore.get();
  const mail = normalizeEmail(email);
  const isFirst = admins.length === 0;

  if (!name.trim()) throw new Error("Enter your full name.");
  if (!isValidEmail(mail)) throw new Error("Enter a valid email address.");
  const issue = passwordIssue(password);
  if (issue) throw new Error(issue);
  if (password !== confirm) throw new Error("Passwords do not match.");
  if (admins.some((a) => a.email === mail)) throw new Error("An account with this email already exists. Try signing in.");

  if (isFirst) {
    if (!cafeName.trim()) throw new Error("Enter your cafe name.");
  } else {
    const expected = (settingsStore.get().inviteCode || "").toUpperCase();
    if (!expected || inviteCode.trim().toUpperCase() !== expected)
      throw new Error("Invalid invite code. Ask the owner for the code in Settings → Team access.");
  }

  const salt = uid("s");
  const admin = {
    id: uid("adm"),
    name: name.trim(),
    email: mail,
    salt,
    passwordHash: await hash(password, salt),
    role: isFirst ? ROLE.OWNER : ROLE.STAFF, // first account owns the cafe
    createdAt: new Date().toISOString(),
  };

  adminsStore.set((list) => [...list, admin]);
  if (isFirst) updateSettings({ cafeName: cafeName.trim(), inviteCode: generateInviteCode() });
  startSession(admin.id, true);
  return admin;
}

export async function signIn({ email, password, remember = false }) {
  const mail = normalizeEmail(email);
  if (!isValidEmail(mail)) throw new Error("Enter a valid email address.");
  if (!password) throw new Error("Enter your password.");

  const attempts = attemptsStore.get()[mail];
  if (attempts?.lockedUntil > Date.now()) {
    const secs = Math.ceil((attempts.lockedUntil - Date.now()) / 1000);
    throw new Error(`Too many attempts. Try again in ${secs}s.`);
  }

  const admin = adminsStore.get().find((a) => a.email === mail);
  const ok = admin && (await hash(password, admin.salt)) === admin.passwordHash;

  if (!ok) {
    const count = (attempts?.count || 0) + 1;
    const locked = count >= MAX_ATTEMPTS;
    attemptsStore.set((all) => ({
      ...all,
      [mail]: { count: locked ? 0 : count, lockedUntil: locked ? Date.now() + LOCK_MS : 0 },
    }));
    throw new Error(
      locked
        ? "Too many attempts. Locked for 60 seconds."
        : `Incorrect email or password. ${MAX_ATTEMPTS - count} attempt${MAX_ATTEMPTS - count === 1 ? "" : "s"} left.`
    );
  }

  attemptsStore.set((all) => {
    const { [mail]: _drop, ...rest } = all;
    return rest;
  });
  startSession(admin.id, remember);
  return admin;
}

export const signOut = () => sessionStore.set(null);
