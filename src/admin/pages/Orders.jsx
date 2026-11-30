import { useEffect, useMemo, useState } from "react";
import {
  ChefHat,
  Inbox,
  KeyRound,
  PackageCheck,
  Phone,
  Search,
  Store,
  UtensilsCrossed,
  X,
  CheckCheck,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { useStore } from "../../services/storage";
import {
  ordersStore,
  tokenOf,
  updateOrderStatus,
} from "../../services/orderService";
import { formatPhone } from "../../services/customerService";
import { formatINR, fmtTime, timeAgo } from "../../utils/format";
import StatusBadge from "../components/StatusBadge";
import "../../Style/AdminOrders.css";

const TABS = [
  { key: "active", label: "Active" },
  { key: "new", label: "New" },
  { key: "preparing", label: "Preparing" },
  { key: "ready", label: "Ready" },
  { key: "completed", label: "Collected" },
  { key: "cancelled", label: "Cancelled" },
  { key: "all", label: "All" },
];

const ACTIVE = ["new", "preparing", "ready"];

export default function Orders() {
  const { admin } = useAuth();
  const { push } = useToast();
  const orders = useStore(ordersStore);
  const [tab, setTab] = useState("active");
  const [query, setQuery] = useState("");
  const [armed, setArmed] = useState(null); // order id waiting for "confirm cancel"
  const [now, setNow] = useState(0);

  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(t);
  }, []);

  const counts = useMemo(() => {
    const c = {
      all: orders.length,
      active: 0,
      new: 0,
      preparing: 0,
      ready: 0,
      completed: 0,
      cancelled: 0,
    };
    orders.forEach((o) => {
      c[o.status] += 1;
      if (ACTIVE.includes(o.status)) c.active += 1;
    });
    return c;
  }, [orders]);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    const digits = q.replace(/\D/g, "");
    return (
      orders
        .filter((o) =>
          tab === "all"
            ? true
            : tab === "active"
              ? ACTIVE.includes(o.status)
              : o.status === tab,
        )
        .filter(
          (o) =>
            !q ||
            o.id.toLowerCase().includes(q) ||
            tokenOf(o).toLowerCase().includes(q) ||
            o.customerName.toLowerCase().includes(q) ||
            (o.customerId || "").toLowerCase().includes(q) ||
            (digits &&
              ((o.customerPhone || "").includes(digits) ||
                String(o.serial) === String(parseInt(digits, 10)))),
        )
        // oldest active orders first so nobody waits; history newest first
        .sort((a, b) =>
          tab === "active" ||
          tab === "new" ||
          tab === "preparing" ||
          tab === "ready"
            ? new Date(a.createdAt) - new Date(b.createdAt)
            : new Date(b.createdAt) - new Date(a.createdAt),
        )
    );
  }, [orders, tab, query]);

  const act = (order, status, message) => {
    updateOrderStatus(order.id, status, admin.name);
    setArmed(null);
    if (message)
      push({
        title: message,
        message: `${tokenOf(order)} · ${order.customerName}`,
        tone: "success",
        duration: 3500,
      });
  };

  return (
    <div className="ad-page">
      <header className="ad-head">
        <div>
          <h1>Orders</h1>
          <p>
            Accept new orders, then tell customers when they're ready to
            collect.
          </p>
        </div>
        <div className="ad-search">
          <Search size={17} />
          <input
            className="ad-input"
            placeholder="Search token, name, or ID"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search orders"
          />
        </div>
      </header>

      <div className="ad-tabs" role="tablist" aria-label="Order status">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={tab === t.key}
            className={`ad-tab ${tab === t.key ? "is-active" : ""}`}
            onClick={() => setTab(t.key)}>
            {t.label}
            <b>{counts[t.key]}</b>
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <div className="ad-card ad-empty">
          <Inbox size={40} />
          <strong>
            {orders.length === 0 ? "No orders yet" : "Nothing here"}
          </strong>
          <span>
            {orders.length === 0
              ? "New orders from customers will pop up here instantly."
              : "Try another tab or clear the search."}
          </span>
        </div>
      ) : (
        <div className="ord-grid">
          {list.map((o) => (
            <article key={o.id} className={`ord ord--${o.status}`}>
              <header className="ord-head">
                <div className="ord-id">
                  <h2 className="num ord-token">{tokenOf(o)}</h2>
                  <span>
                    {fmtTime(o.createdAt)} · {timeAgo(o.createdAt, now)}
                  </span>
                  <small className="num">{o.id}</small>
                </div>
                <StatusBadge status={o.status} />
              </header>

              <div className="ord-meta">
                <span>
                  <Store size={15} /> {o.customerName}
                </span>
                <span>
                  <UtensilsCrossed size={15} />{" "}
                  {o.orderType === "dine-in"
                    ? `Table ${o.tableNo}`
                    : "Takeaway"}
                </span>
                {o.customerPhone && (
                  <span>
                    <Phone size={15} />{" "}
                    <a className="num" href={`tel:+91${o.customerPhone}`}>
                      {formatPhone(o.customerPhone)}
                    </a>
                  </span>
                )}
                {o.pickupCode && (
                  <span title="Ask the customer for this code when handing over">
                    <KeyRound size={15} /> Code{" "}
                    <b className="num">{o.pickupCode}</b>
                  </span>
                )}
                {o.customerId && (
                  <span className="ord-cid num">{o.customerId}</span>
                )}
              </div>

              <ul className="ord-items">
                {o.items.map((i) => (
                  <li key={i.id}>
                    <span className="num ord-qty">{i.qty}×</span> {i.emoji}{" "}
                    {i.name}
                  </li>
                ))}
              </ul>

              <div className="ord-total">
                <span
                  className={`ad-badge ad-badge--${o.paymentStatus === "Paid" ? "paid" : "pending"}`}>
                  {o.paymentMethod} · {o.paymentStatus}
                </span>
                <strong className="num">{formatINR(o.total)}</strong>
              </div>

              <footer className="ord-actions">
                {o.status === "new" && (
                  <button
                    type="button"
                    className="ad-btn ad-btn--primary"
                    onClick={() => act(o, "preparing", "Order accepted")}>
                    <ChefHat size={17} /> Accept &amp; start preparing
                  </button>
                )}
                {o.status === "preparing" && (
                  <button
                    type="button"
                    className="ad-btn ad-btn--success"
                    onClick={() =>
                      act(o, "ready", "Customer notified — order is ready")
                    }>
                    <PackageCheck size={17} /> Mark ready &amp; notify
                  </button>
                )}
                {o.status === "ready" && (
                  <button
                    type="button"
                    className="ad-btn ad-btn--primary"
                    onClick={() => act(o, "completed", "Order collected")}>
                    <CheckCheck size={17} /> Mark collected
                    {o.paymentStatus === "Pending" ? " & paid" : ""}
                  </button>
                )}
                {ACTIVE.includes(o.status) && (
                  <button
                    type="button"
                    className={`ad-btn ad-btn--danger ${armed === o.id ? "is-armed" : ""}`}
                    onClick={() =>
                      armed === o.id
                        ? act(o, "cancelled", "Order cancelled")
                        : setArmed(o.id)
                    }
                    onBlur={() => setArmed((a) => (a === o.id ? null : a))}>
                    {armed === o.id ? (
                      "Confirm cancel?"
                    ) : (
                      <>
                        <X size={16} /> Cancel
                      </>
                    )}
                  </button>
                )}
              </footer>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
