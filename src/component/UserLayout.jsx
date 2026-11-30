import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  Coffee,
  Home,
  PackageCheck,
  ReceiptText,
  ShoppingBag,
  UtensilsCrossed,
} from "lucide-react";
import { useCart } from "../context/CartContext";
import { useStore } from "../services/storage";
import { settingsStore } from "../services/settingsService";
import { ordersStore, myOrdersStore, tokenOf } from "../services/orderService";
import { markRead } from "../services/notificationService";
import {
  useNotificationAlerts,
  useNotificationFeed,
} from "../hooks/useNotifications";
import NotificationBell from "./shared/NotificationBell";
import "../Style/UserLayout.css";

export default function UserLayout() {
  const navigate = useNavigate();
  const settings = useStore(settingsStore);
  const orders = useStore(ordersStore);
  const myIds = useStore(myOrdersStore);
  const { itemCount } = useCart();

  // customer notifications: toast + chime + bell (admin "ready" message lands here)
  const feed = useNotificationFeed("user");
  useNotificationAlerts(feed, () => navigate("/track"));

  const mine = orders.filter((o) => myIds.includes(o.id));
  const active = mine.filter((o) =>
    ["new", "preparing", "ready"].includes(o.status),
  );
  const ready = mine.filter((o) => o.status === "ready");

  return (
    <div className="ul">
      <header className="ul-bar">
        <NavLink
          to="/"
          className="ul-brand"
          aria-label={`${settings.cafeName} home`}>
          <span className="ul-logo">
            <Coffee size={20} />
          </span>
          <span className="ul-brand-name">{settings.cafeName}</span>
        </NavLink>

        <nav className="ul-nav" aria-label="Main">
          <NavLink to="/" end className="ul-link">
            <Home size={18} />
            <span>Home</span>
          </NavLink>
          <NavLink to="/food/allItems" className="ul-link">
            <UtensilsCrossed size={18} />
            <span>Menu</span>
          </NavLink>
          <NavLink to="/track" className="ul-link">
            <ReceiptText size={18} />
            <span>My orders</span>
            {active.length > 0 && <b className="ul-badge">{active.length}</b>}
          </NavLink>
        </nav>

        <div className="ul-actions">
          <NavLink
            to="/cart"
            className="ul-cart"
            aria-label={`Cart, ${itemCount} items`}>
            <ShoppingBag size={20} />
            {itemCount > 0 && (
              <b className="ul-badge ul-badge--float">{itemCount}</b>
            )}
          </NavLink>
          <NotificationBell
            items={feed}
            onMarkAllRead={() => markRead(feed.map((n) => n.id))}
            onItemClick={() => navigate("/track")}
          />
        </div>
      </header>

      {!settings.acceptingOrders && (
        <div className="ul-strip ul-strip--closed" role="status">
          We're not taking new orders right now. Please check back soon.
        </div>
      )}

      {ready.length > 0 && (
        <div className="ul-strip ul-strip--ready" role="status">
          <PackageCheck size={20} />
          <span>
            <strong>
              {ready.length === 1
                ? `Token ${tokenOf(ready[0])} is ready!`
                : `${ready.length} orders are ready!`}
            </strong>{" "}
            Please go to the counter and collect{" "}
            {ready.length === 1 ? "it" : "them"}.
          </span>
          <button type="button" onClick={() => navigate("/track")}>
            View
          </button>
        </div>
      )}

      <div className="ul-content">
        <Outlet />
      </div>
    </div>
  );
}
