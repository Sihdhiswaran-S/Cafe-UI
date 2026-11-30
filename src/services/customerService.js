import { createStore } from "./storage";

/*
  Customer identity (no login needed):
  - id     : auto-generated once per device, e.g. CUS-7K3Q9X  (never changes)
  - name   : optional, display only
  - phone  : 10-digit Indian mobile, REQUIRED to place an order – the real identifier
  Name + phone are remembered on this device to prefill the next order.
*/
export const customerStore = createStore("cafe_customer", null);

const CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no look-alikes (0/O, 1/I)
const rand = (n) =>
  Array.from(
    { length: n },
    () => CHARS[Math.floor(Math.random() * CHARS.length)],
  ).join("");

export function ensureCustomer() {
  let c = customerStore.get();
  if (!c?.id) {
    c = { id: `CUS-${rand(6)}`, name: "", phone: "" };
    customerStore.set(c);
  }
  return c;
}

export const saveCustomer = ({ name, phone }) => {
  const c = ensureCustomer();
  customerStore.set({ ...c, name: name ?? c.name, phone: phone ?? c.phone });
};

// "+91 98765-43210" -> "9876543210"
export function normalizePhone(input) {
  let d = String(input || "").replace(/\D/g, "");
  if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
  if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  return d;
}

export const isValidPhone = (input) =>
  /^[6-9]\d{9}$/.test(normalizePhone(input));

export const maskPhone = (p) => (p ? `XXXXXX${String(p).slice(-4)}` : "—");

export const formatPhone = (p) =>
  p && p.length === 10 ? `${p.slice(0, 5)} ${p.slice(5)}` : p || "—";
