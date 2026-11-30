import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { formatINR, useCart } from "../context/CartContext";
import { useStore } from "../services/storage";
import { settingsStore } from "../services/settingsService";
import {
  customerStore,
  ensureCustomer,
  saveCustomer,
} from "../services/customerService";
import CheckoutSteps from "./shared/CheckoutSteps";
import "../Style/OrderPage.css";

const PAYMENT_METHODS = [
  { id: "upi", label: "UPI", hint: "Pay now", emoji: "📱", status: "Paid" },
  { id: "card", label: "Card", hint: "Pay now", emoji: "💳", status: "Paid" },
  {
    id: "cash",
    label: "Cash",
    hint: "Pay at counter",
    emoji: "💵",
    status: "Pending",
  },
];

const ORDER_TYPES = [
  { id: "dine-in", label: "Dine-in" },
  { id: "takeaway", label: "Takeaway" },
];

export default function OrderPage() {
  const navigate = useNavigate();
  const { items, itemCount, subtotal, tax, total, taxPercent, placeOrder } =
    useCart();
  const settings = useStore(settingsStore);
  const customer = useStore(customerStore);

  const [name, setName] = useState(customer?.name || "");
  const [orderType, setOrderType] = useState("dine-in");
  const [tableNo, setTableNo] = useState("");
  const [paymentId, setPaymentId] = useState("upi");
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [busy, setBusy] = useState(false);

  const tableRef = useRef(null);
  const submitting = useRef(false); // blocks double-taps creating two orders

  useEffect(() => {
    ensureCustomer();
  }, []); // creates this device's customer ID once

  // Nothing to order -> back to the cart
  if (items.length === 0 && !busy) return <Navigate to="/cart" replace />;

  const closed = !settings.acceptingOrders;

  const validate = () => {
    const e = {};
    if (orderType === "dine-in" && !/^[A-Za-z0-9-]{1,6}$/.test(tableNo.trim()))
      e.table = "Enter your table number (letters/numbers, up to 6).";
    return e;
  };

  const handleConfirm = (ev) => {
    ev.preventDefault();
    if (submitting.current) return;
    setSubmitError("");

    const e = validate();
    setErrors(e);
    if (e.table) return tableRef.current?.focus();

    submitting.current = true;
    setBusy(true);
    const method = PAYMENT_METHODS.find((m) => m.id === paymentId);
    const me = ensureCustomer();
    try {
      const order = placeOrder({
        customerId: me.id,
        customerName: name.trim() || "Guest",
        orderType,
        tableNo: orderType === "dine-in" ? tableNo.trim().toUpperCase() : "",
        paymentMethod: method.label,
        paymentStatus: method.status,
      });
      saveCustomer({ name: name.trim() }); // prefill next time
      navigate(`/order/confirmed/${order.id}`, { replace: true });
    } catch (err) {
      // cart stays untouched so nothing is lost
      setSubmitError(
        err.message || "Could not place the order. Please try again.",
      );
      submitting.current = false;
      setBusy(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const errorList = Object.values(errors).filter(Boolean);

  return (
    <main className="op">
      <header className="op-header">
        <button
          type="button"
          className="op-back"
          onClick={() => navigate("/cart")}>
          ← Cart
        </button>
        <div>
          <h1>Your details</h1>
          <p>
            {itemCount} {itemCount === 1 ? "item" : "items"} ·{" "}
            {formatINR(total)}
          </p>
        </div>
      </header>

      <CheckoutSteps current="details" />

      {closed && (
        <p className="op-alert" role="alert">
          The cafe isn't accepting orders right now. Your cart is saved — try
          again soon.
        </p>
      )}
      {submitError && (
        <p className="op-alert" role="alert">
          {submitError} <Link to="/cart">Review cart</Link>
        </p>
      )}
      {errorList.length > 0 && (
        <div className="op-alert" role="alert">
          Please fix{" "}
          {errorList.length === 1 ? "1 thing" : `${errorList.length} things`} to
          continue.
        </div>
      )}

      <form className="op-layout" onSubmit={handleConfirm} noValidate>
        {/* ---------- Left: details ---------- */}
        <div className="op-main">
          <section className="op-card">
            <h2>Who's ordering?</h2>
            <label className="op-field">
              <span>
                Name <em>(optional)</em>
              </span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Guest"
                autoComplete="name"
              />
            </label>
            {customer?.id && (
              <p className="op-cid">
                Your customer ID: <b className="num">{customer.id}</b> — saved
                with every order so staff can tell you apart from other guests.
              </p>
            )}
          </section>

          <section className="op-card">
            <h2>How would you like it?</h2>
            <div
              className="op-segment"
              role="radiogroup"
              aria-label="Order type">
              {ORDER_TYPES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="radio"
                  aria-checked={orderType === t.id}
                  className={orderType === t.id ? "is-active" : ""}
                  onClick={() => {
                    setOrderType(t.id);
                    setErrors((x) => ({ ...x, table: "" }));
                  }}>
                  {t.label}
                </button>
              ))}
            </div>

            {orderType === "dine-in" ? (
              <label className="op-field">
                <span>
                  Table number <b className="op-req">required</b>
                </span>
                <input
                  ref={tableRef}
                  type="text"
                  value={tableNo}
                  onChange={(e) => {
                    setTableNo(e.target.value);
                    setErrors((x) => ({ ...x, table: "" }));
                  }}
                  placeholder="e.g. 7"
                  maxLength={6}
                  aria-invalid={Boolean(errors.table)}
                />
              </label>
            ) : (
              <p className="op-help">
                You'll get a 4-digit pickup code to show at the counter.
              </p>
            )}
            {errors.table && (
              <p className="op-error" role="alert">
                {errors.table}
              </p>
            )}
          </section>

          <section className="op-card">
            <h2>Payment method</h2>
            <div
              className="op-pay"
              role="radiogroup"
              aria-label="Payment method">
              {PAYMENT_METHODS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  role="radio"
                  aria-checked={paymentId === m.id}
                  className={`op-pay-opt ${paymentId === m.id ? "is-active" : ""}`}
                  onClick={() => setPaymentId(m.id)}>
                  <span className="op-pay-emoji" aria-hidden="true">
                    {m.emoji}
                  </span>
                  <strong>{m.label}</strong>
                  <small>{m.hint}</small>
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* ---------- Right: summary ---------- */}
        <aside className="op-summary" aria-label="Order summary">
          <h2>Order summary</h2>
          <ul className="op-items">
            {items.map((i) => (
              <li key={i.id}>
                <span className="op-item-name">
                  <span aria-hidden="true">{i.emoji}</span> {i.name}
                  <em> × {i.qty}</em>
                </span>
                <span className="op-num">{formatINR(i.price * i.qty)}</span>
              </li>
            ))}
          </ul>

          <dl>
            <div>
              <dt>Subtotal</dt>
              <dd>{formatINR(subtotal)}</dd>
            </div>
            <div>
              <dt>GST ({taxPercent}%)</dt>
              <dd>{formatINR(tax)}</dd>
            </div>
            <div className="op-total">
              <dt>Total</dt>
              <dd>{formatINR(total)}</dd>
            </div>
          </dl>

          <p className="op-token-note">
            🎟️ Your <strong>order token</strong> (like{" "}
            <span className="num">#042</span>) is created when you place the
            order.
          </p>

          <button
            type="submit"
            className="op-confirm"
            disabled={closed || busy}>
            {busy ? "Placing order…" : `Place order · ${formatINR(total)}`}
          </button>
        </aside>
      </form>
    </main>
  );
}
