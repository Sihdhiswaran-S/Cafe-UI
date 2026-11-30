import { createStore, uid } from "./storage";

/*
  audience: "admin" | "user"
  tone:     "info" | "success" | "warning" | "danger"  (drives colour + icon)
  silent:   true = shows in the bell list but no toast / chime
*/
export const notificationsStore = createStore("cafe_notifications", []);

export function notify(n) {
  const item = {
    id: uid("n"),
    createdAt: new Date().toISOString(),
    read: false,
    tone: "info",
    ...n,
  };
  notificationsStore.set((list) => [item, ...list].slice(0, 200));
  return item;
}

export const markRead = (ids) =>
  notificationsStore.set((list) =>
    list.map((n) => (ids.includes(n.id) ? { ...n, read: true } : n))
  );

export const clearNotifications = () => notificationsStore.set([]);
