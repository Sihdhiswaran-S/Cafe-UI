import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Check,
  ChefHat,
  PackageCheck,
  ReceiptText,
  Search,
  ShoppingBag,
  XCircle,
} from "lucide-react";
import { useStore } from "../services/storage";
import {
  claimOrder,
  myOrdersStore,
  ordersStore,
} from "../services/orderService";
import { formatINR, timeAgo } from "../utils/format";
import { OrderFacts, StatusChip, TokenBadge } from "./shared/OrderBits";
import "../Style/TrackPage.css";

const STEPS = [
  { key: "new", label: "Placed", icon: ShoppingBag },
  { key: "preparing", label: "Preparing", icon: ChefHat },
  { key: "ready", label: "Ready", icon: PackageCheck },
  { key: "completed", label: "Collected", icon: Check },
];

const HEADLINES = {
  new: "Waiting for the cafe to accept your order…",
  preparing: "Your order is being prepared.",
  ready: "Your order is ready — please go to the counter and collect it.",
  completed: "Collected. Enjoy!",
  cancelled: "This order was cancelled by the cafe.",
};

// Re-link an order made on another device / after clearing the browser
function FindOrder() {
  const [token, setToken] = useState("");
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState(null);

  const submit = (e) => {
    e.preventDefault();
    const found = claimOrder(token, code);
    setMsg(
      found
        ? {
            ok: true,
            text: `Found ${found.token}. It's now in your list below.`,
          }
        : { ok: false, text: "No order matches that token and pickup code." },
    );
    if (found) {
      setToken("");
      setCode("");
    }
  };

  return (
    <details className="tp-find">
      <summary>
        <Search size={16} /> Can't see your order? Find it with your token
      </summary>
      <form onSubmit={submit}>
        <label>
          <span>Token</span>
          <input
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="#042"
            inputMode="numeric"
          />
        </label>
        <label>
          <span>4-digit pickup code</span>
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="4821"
            inputMode="numeric"
            maxLength={4}
          />
        </label>
        <button type="submit" className="tp-btn tp-btn--primary">
          Find order
        </button>
      </form>
      {msg && (
        <p className={`tp-find-msg ${msg.ok ? "ok" : "bad"}`} role="status">
          {msg.text}
        </p>
      )}
    </details>
  );
}

export default function TrackPage() {
  const navigate = useNavigate();
  const orders = useStore(ordersStore);
  const myIds = useStore(myOrdersStore);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(t);
  }, []);

  const mine = orders.filter((o) => myIds.includes(o.id));

  if (mine.length === 0) {
    return (
      <main className="tp tp-empty">
        <div className="tp-empty-icon">
          <ReceiptText size={40} />
        </div>
        <h1>No orders yet</h1>
        <p>Orders you place show up here with their token and live updates.</p>
        <button
          type="button"
          className="tp-btn tp-btn--primary"
          onClick={() => navigate("/food/allItems")}>
          Browse menu
        </button>
        <div className="tp-find-wrap">
          <FindOrder />
        </div>
      </main>
    );
  }

  return (
    <main className="tp">
      <header className="tp-header">
        <h1>My orders</h1>
        <p>
          Show your token at the counter. Updates also arrive as notifications.
        </p>
      </header>

      <FindOrder />

      <div className="tp-list">
        {mine.map((o) => {
          const cancelled = o.status === "cancelled";
          const stepIndex = STEPS.findIndex((s) => s.key === o.status);
          return (
            <article key={o.id} className={`tp-card tp-card--${o.status}`}>
              <div className="tp-top">
                <TokenBadge order={o} />
                <div className="tp-top-info">
                  <span className="num tp-id">{o.id}</span>
                  <span className="tp-time">{timeAgo(o.createdAt, now)}</span>
                </div>
                <div className="tp-top-right">
                  <StatusChip status={o.status} />
                  <strong className="num tp-total">{formatINR(o.total)}</strong>
                </div>
              </div>

              <p
                className={`tp-headline tp-headline--${o.status}`}
                role="status">
                {o.status === "ready" && <PackageCheck size={20} />}
                {cancelled && <XCircle size={20} />}
                {HEADLINES[o.status]}
              </p>

              {!cancelled && (
                <ol className="tp-steps" aria-label="Order progress">
                  {STEPS.map((s, i) => {
                    const state =
                      i < stepIndex
                        ? "done"
                        : i === stepIndex
                          ? "current"
                          : "todo";
                    const Icon = s.icon;
                    return (
                      <li key={s.key} className={`tp-step tp-step--${state}`}>
                        <span className="tp-step-dot">
                          <Icon size={16} />
                        </span>
                        <span className="tp-step-label">{s.label}</span>
                      </li>
                    );
                  })}
                </ol>
              )}

              <OrderFacts order={o} />

              <ul className="tp-items">
                {o.items.map((i) => (
                  <li key={i.id}>
                    <span>
                      {i.emoji} {i.name}
                    </span>
                    <span className="num">× {i.qty}</span>
                  </li>
                ))}
              </ul>

              <footer className="tp-foot">
                <Link className="tp-btn" to={`/ebill/${o.id}`}>
                  View E-Bill
                </Link>
              </footer>
            </article>
          );
        })}
      </div>
    </main>
  );
}
