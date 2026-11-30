import { useEffect, useMemo, useRef } from "react";
import { useStore } from "../services/storage";
import { notificationsStore } from "../services/notificationService";
import { myOrdersStore } from "../services/orderService";
import { useToast } from "../context/ToastContext";
import { playChime } from "../utils/chime";

// Notifications for one side of the app.
// - admin: every "new order" alert
// - user : only alerts about orders placed from this device
export function useNotificationFeed(audience) {
  const all = useStore(notificationsStore);
  const myOrderIds = useStore(myOrdersStore);
  return useMemo(
    () =>
      all.filter(
        (n) => n.audience === audience && (audience === "admin" || myOrderIds.includes(n.orderId))
      ),
    [all, audience, myOrderIds]
  );
}

function browserNotify(n) {
  try {
    if ("Notification" in window && Notification.permission === "granted" && document.hidden) {
      new Notification(n.title, { body: n.message });
    }
  } catch {
    /* unsupported */
  }
}

export const canAskForAlerts = () =>
  typeof window !== "undefined" && "Notification" in window && Notification.permission === "default";

export const askForAlerts = () => {
  try {
    return Notification.requestPermission();
  } catch {
    return Promise.resolve("denied");
  }
};

// Shows a toast + chime (+ OS notification when the tab is hidden) for each NEW item.
export function useNotificationAlerts(items, onOpen) {
  const { push } = useToast();
  const seen = useRef(null);
  const openRef = useRef(onOpen);
  openRef.current = onOpen;

  useEffect(() => {
    if (seen.current === null) {
      seen.current = new Set(items.map((i) => i.id)); // existing ones are not "new"
      return;
    }
    const fresh = items.filter((i) => !seen.current.has(i.id)).reverse();
    fresh.forEach((n) => {
      seen.current.add(n.id);
      if (n.silent) return;
      push({
        title: n.title,
        message: n.message,
        tone: n.tone,
        sticky: n.tone === "success",
        action: { label: "View", onClick: () => openRef.current?.(n) },
      });
      playChime();
      browserNotify(n);
    });
  }, [items, push]);
}
