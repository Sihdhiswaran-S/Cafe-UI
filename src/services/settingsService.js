import { createStore } from "./storage";

export const settingsStore = createStore("cafe_settings", {
  cafeName: "Your Cafe",
  address: "Bengaluru, Karnataka",
  phone: "",
  gstin: "",
  taxPercent: 5,
  acceptingOrders: true,
  inviteCode: "", // staff must enter this to create an admin account (set on first sign-up)
});

export const updateSettings = (patch) =>
  settingsStore.set((s) => ({ ...s, ...patch }));

// 8 characters, no look-alike letters (0/O, 1/I)
export function generateInviteCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 8; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}
