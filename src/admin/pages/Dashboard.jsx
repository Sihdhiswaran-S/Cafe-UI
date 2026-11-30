import { useMemo } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, BellRing, IndianRupee, ReceiptText, ShoppingBag, TrendingUp } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useStore } from "../../services/storage";
import { ordersStore } from "../../services/orderService";
import { menuStore } from "../../services/menuService";
import { computeStats } from "../../utils/analytics";
import { formatINR, timeAgo } from "../../utils/format";
import StatusBadge from "../components/StatusBadge";
import "../../Style/AdminDashboard.css";

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
};

function Stat({ icon: Icon, label, value, tone, hint }) {
  return (
    <div className={`dash-stat dash-stat--${tone}`}>
      <span className="dash-stat-icon"><Icon size={20} /></span>
      <div>
        <small>{label}</small>
        <strong className="num">{value}</strong>
        {hint && <em>{hint}</em>}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { admin } = useAuth();
  const orders = useStore(ordersStore);
  const menu = useStore(menuStore);
  const s = useMemo(() => computeStats(orders, menu), [orders, menu]);

  const maxRevenue = Math.max(1, ...s.days.map((d) => d.revenue));
  const totalOrders = orders.length || 1;
  const segments = [
    ["new", "New"], ["preparing", "Preparing"], ["ready", "Ready"], ["completed", "Collected"], ["cancelled", "Cancelled"],
  ];
  const maxQty = Math.max(1, ...s.topItems.map((i) => i.qty));

  return (
    <div className="ad-page">
      <header className="ad-head">
        <div>
          <h1>{greeting()}, {admin.name.split(" ")[0]} 👋</h1>
          <p>{new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })} — here's how the cafe is doing.</p>
        </div>
        <Link to="/admin/orders" className="ad-btn ad-btn--primary"><ReceiptText size={18} /> Manage orders</Link>
      </header>

      <section className="dash-stats" aria-label="Today at a glance">
        <Stat icon={IndianRupee} tone="indigo" label="Revenue today" value={formatINR(s.revenueToday)} />
        <Stat icon={ShoppingBag} tone="green" label="Orders today" value={s.ordersToday} />
        <Stat icon={BellRing} tone="amber" label="Waiting to accept" value={s.needsAttention} hint={s.needsAttention ? "Needs you" : "All clear"} />
        <Stat icon={TrendingUp} tone="slate" label="Avg. order value" value={formatINR(s.avgOrder)} />
      </section>

      <div className="dash-grid">
        <section className="ad-card dash-chart">
          <div className="ad-card-head"><h2>Revenue · last 7 days</h2></div>
          <div className="dash-bars" role="img" aria-label="Revenue per day for the last 7 days">
            {s.days.map((d) => (
              <div key={d.label + d.isToday} className={`dash-bar ${d.isToday ? "is-today" : ""}`}>
                <span className="dash-bar-val num">{d.revenue ? Math.round(d.revenue) : ""}</span>
                <div className="dash-bar-track">
                  <i style={{ height: `${(d.revenue / maxRevenue) * 100}%` }} />
                </div>
                <span className="dash-bar-label">{d.isToday ? "Today" : d.label}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="ad-card">
          <div className="ad-card-head"><h2>Order status</h2></div>
          {orders.length === 0 ? (
            <p className="dash-muted">No orders yet. They'll appear here live.</p>
          ) : (
            <>
              <div className="dash-split" aria-hidden="true">
                {segments.map(([k]) => s.statusCounts[k] > 0 && (
                  <i key={k} className={`seg seg--${k}`} style={{ flexGrow: s.statusCounts[k] }} />
                ))}
              </div>
              <ul className="dash-legend">
                {segments.map(([k, label]) => (
                  <li key={k}>
                    <i className={`seg seg--${k}`} /> {label}
                    <b className="num">{s.statusCounts[k]}</b>
                    <small className="num">{Math.round((s.statusCounts[k] / totalOrders) * 100)}%</small>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>

        <section className="ad-card">
          <div className="ad-card-head"><h2>Top sellers</h2></div>
          {s.topItems.length === 0 ? (
            <p className="dash-muted">Sales will rank here after the first orders.</p>
          ) : (
            <ul className="dash-top">
              {s.topItems.map((i) => (
                <li key={i.id}>
                  <span className="dash-top-emoji">{i.emoji}</span>
                  <div>
                    <div className="dash-top-row"><strong>{i.name}</strong><span className="num">{i.qty} sold</span></div>
                    <div className="dash-top-bar"><i style={{ width: `${(i.qty / maxQty) * 100}%` }} /></div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="ad-card">
          <div className="ad-card-head">
            <h2>Stock alerts</h2>
            <Link to="/admin/menu" className="dash-link">Manage</Link>
          </div>
          {s.lowStock.length === 0 ? (
            <p className="dash-muted">Everything is well stocked. ✅</p>
          ) : (
            <ul className="dash-stock">
              {s.lowStock.slice(0, 6).map((m) => (
                <li key={m.id}>
                  <span>{m.emoji} {m.name}</span>
                  <span className={`ad-badge ${m.stock === 0 ? "ad-badge--cancelled" : "ad-badge--preparing"}`}>
                    {m.stock === 0 ? "Out of stock" : `${m.stock} left`}
                  </span>
                </li>
              ))}
            </ul>
          )}
          {s.lowStock.length > 0 && <p className="dash-warn"><AlertTriangle size={15} /> {s.lowStock.length} item(s) need restocking</p>}
        </section>

        <section className="ad-card dash-recent">
          <div className="ad-card-head">
            <h2>Recent orders</h2>
            <Link to="/admin/orders" className="dash-link">View all</Link>
          </div>
          {orders.length === 0 ? (
            <p className="dash-muted">No orders yet.</p>
          ) : (
            <div className="ad-table-wrap">
              <table className="ad-table">
                <thead><tr><th>Order</th><th>Customer</th><th>Placed</th><th>Status</th><th className="r">Total</th></tr></thead>
                <tbody>
                  {orders.slice(0, 5).map((o) => (
                    <tr key={o.id}>
                      <td className="num"><strong>{o.id}</strong></td>
                      <td>{o.customerName}</td>
                      <td>{timeAgo(o.createdAt)}</td>
                      <td><StatusBadge status={o.status} /></td>
                      <td className="r num">{formatINR(o.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
