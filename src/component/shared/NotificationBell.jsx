import { useEffect, useRef, useState } from "react";
import { Bell, BellRing, CheckCheck } from "lucide-react";
import { timeAgo } from "../../utils/format";
import { askForAlerts, canAskForAlerts } from "../../hooks/useNotifications";
import "../../Style/Notifications.css";

/*
  items: notifications (newest first)
  onMarkAllRead(): void
  onItemClick(n): void
  variant: "light" | "dark"  (button styling for the surrounding bar)
*/
export default function NotificationBell({ items, onMarkAllRead, onItemClick, variant = "light" }) {
  const [open, setOpen] = useState(false);
  const [askable, setAskable] = useState(canAskForAlerts());
  const ref = useRef(null);
  const unread = items.filter((n) => !n.read).length;

  useEffect(() => {
    if (!open) return;
    const close = (e) => {
      if (!ref.current?.contains(e.target)) setOpen(false);
    };
    const esc = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  return (
    <div className="bell" ref={ref}>
      <button
        type="button"
        className={`bell-btn bell-btn--${variant}`}
        onClick={() => setOpen((o) => !o)}
        aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}
        aria-expanded={open}
      >
        {unread ? <BellRing size={20} /> : <Bell size={20} />}
        {unread > 0 && <span className="bell-count">{unread > 9 ? "9+" : unread}</span>}
      </button>

      {open && (
        <div className="bell-panel" role="dialog" aria-label="Notifications">
          <header>
            <h3>Notifications</h3>
            {unread > 0 && (
              <button type="button" className="bell-link" onClick={onMarkAllRead}>
                <CheckCheck size={15} /> Mark all read
              </button>
            )}
          </header>

          {askable && (
            <button
              type="button"
              className="bell-enable"
              onClick={async () => {
                await askForAlerts();
                setAskable(false);
              }}
            >
              Turn on alerts when this tab is in the background
            </button>
          )}

          {items.length === 0 ? (
            <p className="bell-empty">You're all caught up.</p>
          ) : (
            <ul>
              {items.slice(0, 20).map((n) => (
                <li key={n.id}>
                  <button
                    type="button"
                    className={`bell-item bell-item--${n.tone} ${n.read ? "" : "is-unread"}`}
                    onClick={() => {
                      setOpen(false);
                      onItemClick?.(n);
                    }}
                  >
                    <span className="bell-dot" aria-hidden="true" />
                    <span className="bell-text">
                      <strong>{n.title}</strong>
                      <span>{n.message}</span>
                      <time>{timeAgo(n.createdAt)}</time>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
