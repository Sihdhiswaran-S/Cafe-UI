import { useEffect, useRef, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { formatINR, useCart } from "../context/CartContext";
import { useStore } from "../services/storage";
import { ordersStore } from "../services/orderService";
import { settingsStore } from "../services/settingsService";
import { fmtDate, fmtTime } from "../utils/format";
import { maskPhone } from "../services/customerService";
import "../Style/EBillPage.css";

export default function EBillPage() {
  const navigate = useNavigate();
  const { orderId } = useParams(); // /ebill/:orderId  (or /ebill = latest order)
  const { lastOrder } = useCart();
  const orders = useStore(ordersStore);
  const cafe = useStore(settingsStore); // cafe name / address / GSTIN are edited by the admin

  // Changing this key replays the paper-feed animation
  const [feedKey, setFeedKey] = useState(0);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  // live copy from the orders store so the status chip updates in real time
  const wantedId = orderId || lastOrder?.id;
  const order =
    orders.find((o) => o.id === wantedId) ?? (orderId ? null : lastOrder);

  if (!order) return <Navigate to="/track" replace />;

  const isPaid = order.paymentStatus === "Paid";
  const cancelled = order.status === "cancelled";
  const taxPercent = order.taxPercent ?? cafe.taxPercent;

  const handlePrint = () => {
    setFeedKey((k) => k + 1);
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    // wait for the paper to finish feeding, then open the print dialog
    timer.current = setTimeout(() => window.print(), reduce ? 0 : 900);
  };

  return (
    <main className="eb">
      <div className="eb-toolbar">
        <div>
          <h1>E-Bill</h1>
          <p>
            Order {order.id} ·{" "}
            <span
              className={`eb-chip ${isPaid ? "eb-chip--paid" : "eb-chip--pending"}`}>
              {order.paymentStatus}
            </span>
          </p>
        </div>
        <div className="eb-actions">
          <button
            type="button"
            className="eb-btn"
            onClick={() => navigate("/track")}>
            Track order
          </button>
          <button
            type="button"
            className="eb-btn eb-btn--primary"
            onClick={handlePrint}>
            Print E-Bill
          </button>
        </div>
      </div>

      <div className="eb-printer" aria-hidden="true" />

      <div className="eb-slot">
        <article
          key={feedKey}
          className="eb-receipt"
          aria-label="E-Bill receipt">
          <header className="eb-center">
            <h2 className="eb-shop">{cafe.cafeName.toUpperCase()}</h2>
            {cafe.address && <div>{cafe.address}</div>}
            {cafe.phone && <div>{cafe.phone}</div>}
            {cafe.gstin && <div>GSTIN: {cafe.gstin}</div>}
          </header>

          <hr className="eb-hr" />

          <div className="eb-center eb-token">
            <small>TOKEN</small>
            <strong>{order.token || order.id}</strong>
          </div>

          <hr className="eb-hr" />

          <dl className="eb-meta">
            <div>
              <dt>Bill No</dt>
              <dd>{order.id}</dd>
            </div>
            <div>
              <dt>Date</dt>
              <dd>{fmtDate(order.createdAt)}</dd>
            </div>
            <div>
              <dt>Time</dt>
              <dd>{fmtTime(order.createdAt)}</dd>
            </div>
            <div>
              <dt>Customer</dt>
              <dd>{order.customerName}</dd>
            </div>
            {order.customerId && (
              <div>
                <dt>Cust ID</dt>
                <dd>{order.customerId}</dd>
              </div>
            )}
            <div>
              <dt>Type</dt>
              <dd>
                {order.orderType === "dine-in"
                  ? `Dine-in · Table ${order.tableNo}`
                  : "Takeaway"}
              </dd>
            </div>
            <div>
              <dt>Payment</dt>
              <dd>{order.paymentMethod}</dd>
            </div>
            {order.pickupCode && (
              <div>
                <dt>Pickup code</dt>
                <dd>{order.pickupCode}</dd>
              </div>
            )}
          </dl>

          <hr className="eb-hr" />

          <div className="eb-line eb-line--head">
            <span>ITEM</span>
            <span>AMT</span>
          </div>

          <ul className="eb-items">
            {order.items.map((i) => (
              <li key={i.id}>
                <div className="eb-line">
                  <span>{i.name}</span>
                  <span>{formatINR(i.price * i.qty)}</span>
                </div>
                <div className="eb-sub">
                  {i.qty} x {formatINR(i.price)}
                </div>
              </li>
            ))}
          </ul>

          <hr className="eb-hr" />

          <div className="eb-line">
            <span>Subtotal</span>
            <span>{formatINR(order.subtotal)}</span>
          </div>
          <div className="eb-line">
            <span>GST ({taxPercent}%)</span>
            <span>{formatINR(order.tax)}</span>
          </div>

          <hr className="eb-hr" />

          <div className="eb-line eb-grand">
            <span>TOTAL</span>
            <span>{formatINR(order.total)}</span>
          </div>

          <hr className="eb-hr" />

          <div className="eb-center eb-status">
            {cancelled
              ? "** CANCELLED **"
              : isPaid
                ? "** PAID **"
                : "** PAYMENT PENDING **"}
          </div>

          <div className="eb-center eb-thanks">
            Items: {order.items.reduce((s, i) => s + i.qty, 0)}
            <br />
            Thank you! Visit again.
          </div>
        </article>
      </div>
    </main>
  );
}
