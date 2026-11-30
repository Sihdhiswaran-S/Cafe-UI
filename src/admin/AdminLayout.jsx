import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  Coffee,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu as MenuIcon,
  ReceiptText,
  Settings,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useStore } from "../services/storage";
import { ordersStore } from "../services/orderService";
import { settingsStore, updateSettings } from "../services/settingsService";
import { markRead } from "../services/notificationService";
import {
  useNotificationAlerts,
  useNotificationFeed,
} from "../hooks/useNotifications";
import NotificationBell from "../component/shared/NotificationBell";
import "../Style/AdminLayout.css";
import "../Style/AdminCommon.css";

const TITLES = {
  "/admin": "Dashboard",
  "/admin/orders": "Orders",
  "/admin/menu": "Menu & stock",
  "/admin/customers": "Customers",
  "/admin/settings": "Settings",
};

export default function AdminLayout() {
  const { admin, signOut } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const settings = useStore(settingsStore);
  const orders = useStore(ordersStore);

  // new-order alerts: toast + chime + bell
  const feed = useNotificationFeed("admin");
  useNotificationAlerts(feed, () => navigate("/admin/orders"));

  const newCount = orders.filter((o) => o.status === "new").length;

  useEffect(() => setOpen(false), [pathname]);

  // tab title shows pending work, e.g. "(2) Orders"
  useEffect(() => {
    document.title = `${newCount ? `(${newCount}) ` : ""}${TITLES[pathname] || "Admin"} · ${settings.cafeName}`;
    return () => {
      document.title = settings.cafeName;
    };
  }, [newCount, pathname, settings.cafeName]);

  const isOwner = admin.role === "owner";
  const links = [
    { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
    {
      to: "/admin/orders",
      label: "Orders",
      icon: ReceiptText,
      count: newCount,
    },
    { to: "/admin/menu", label: "Menu & stock", icon: UtensilsCrossed },
    { to: "/admin/customers", label: "Customers", icon: Users },
    ...(isOwner
      ? [{ to: "/admin/settings", label: "Settings", icon: Settings }]
      : []),
  ];

  return (
    <div className="al">
      <div
        className={`al-scrim ${open ? "is-open" : ""}`}
        onClick={() => setOpen(false)}
      />

      <aside
        className={`al-side ${open ? "is-open" : ""}`}
        aria-label="Admin navigation">
        <div className="al-brand">
          <span className="al-logo">
            <Coffee size={20} />
          </span>
          <div>
            <strong>{settings.cafeName}</strong>
            <small>Admin panel</small>
          </div>
        </div>

        <nav className="al-nav">
          {links.map(({ to, label, icon: Icon, end, count }) => (
            <NavLink key={to} to={to} end={end} className="al-link">
              <Icon size={19} />
              {label}
              {count > 0 && <span className="al-count">{count}</span>}
            </NavLink>
          ))}
          <a className="al-link" href="/" target="_blank" rel="noreferrer">
            <ExternalLink size={19} />
            Customer view
          </a>
        </nav>

        <div className="al-user">
          <span className="al-avatar">
            {admin.name.charAt(0).toUpperCase()}
          </span>
          <div className="al-user-text">
            <strong>{admin.name}</strong>
            <small>{admin.role}</small>
          </div>
          <button
            type="button"
            className="al-out"
            aria-label="Sign out"
            onClick={() => {
              signOut();
              navigate("/admin/signin", { replace: true });
            }}>
            <LogOut size={18} />
          </button>
        </div>
      </aside>

      <div className="al-main">
        <header className="al-top">
          <button
            type="button"
            className="al-menu-btn"
            onClick={() => setOpen(true)}
            aria-label="Open menu">
            <MenuIcon size={20} />
          </button>
          <h2 className="al-title">{TITLES[pathname] || "Admin"}</h2>

          <div className="al-top-right">
            <label
              className={`al-open ${settings.acceptingOrders ? "is-open" : ""}`}>
              <i className="dot" />
              <span>
                {settings.acceptingOrders
                  ? "Accepting orders"
                  : "Orders paused"}
              </span>
              <span className="ad-switch">
                <input
                  type="checkbox"
                  role="switch"
                  checked={settings.acceptingOrders}
                  onChange={(e) =>
                    updateSettings({ acceptingOrders: e.target.checked })
                  }
                  aria-label="Accepting orders"
                />
                <i />
              </span>
            </label>

            <NotificationBell
              items={feed}
              onMarkAllRead={() => markRead(feed.map((n) => n.id))}
              onItemClick={() => navigate("/admin/orders")}
            />
          </div>
        </header>

        <main className="al-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
