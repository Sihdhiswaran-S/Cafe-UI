import { useNavigate } from "react-router-dom";
import CheckoutSteps from "./shared/CheckoutSteps";
import { formatINR, useCart } from "../context/CartContext";
import "../Style/CartPage.css";

export default function CartPage() {
  const navigate = useNavigate();
  const {
    items,
    itemCount,
    subtotal,
    tax,
    total,
    taxPercent,
    increment,
    decrement,
    removeItem,
    clearCart,
  } = useCart();

  if (items.length === 0) {
    return (
      <main className="cp cp-empty">
        <div className="cp-empty-icon" aria-hidden="true">
          🛒
        </div>
        <h1>Your cart is empty</h1>
        <p>Add something from the menu to start an order.</p>
        <button
          type="button"
          className="cp-btn cp-btn--primary"
          onClick={() => navigate("/food/allItems")}>
          Browse menu
        </button>
        <button
          type="button"
          className="cp-link"
          onClick={() => navigate("/track")}>
          Already ordered? Track your order
        </button>
      </main>
    );
  }

  return (
    <main className="cp">
      <header className="cp-header">
        <button
          type="button"
          className="cp-back"
          onClick={() => navigate("/food/allItems")}>
          ← Menu
        </button>
        <div className="cp-heading">
          <h1>Your cart</h1>
          <p>
            {itemCount} {itemCount === 1 ? "item" : "items"}
          </p>
        </div>
        <button type="button" className="cp-clear" onClick={clearCart}>
          Clear cart
        </button>
      </header>

      <CheckoutSteps current="cart" />

      <div className="cp-layout">
        <section className="cp-list" aria-label="Cart items">
          {items.map((item) => {
            const atLimit = item.qty >= item.stock;
            return (
              <article className="cp-row" key={item.id}>
                <div className="cp-thumb" aria-hidden="true">
                  {item.emoji}
                </div>

                <div className="cp-info">
                  <h2>{item.name}</h2>
                  <span className="cp-unit">{formatINR(item.price)} each</span>
                  {atLimit && (
                    <span className="cp-limit">Max stock reached</span>
                  )}
                </div>

                <div
                  className="cp-stepper"
                  role="group"
                  aria-label={`Quantity of ${item.name}`}>
                  <button
                    type="button"
                    onClick={() => decrement(item.id)}
                    aria-label={`Decrease ${item.name}`}>
                    −
                  </button>
                  <output>{item.qty}</output>
                  <button
                    type="button"
                    onClick={() => increment(item.id)}
                    disabled={atLimit}
                    aria-label={`Increase ${item.name}`}>
                    +
                  </button>
                </div>

                <div className="cp-line">
                  {formatINR(item.price * item.qty)}
                </div>

                <button
                  type="button"
                  className="cp-remove"
                  onClick={() => removeItem(item.id)}
                  aria-label={`Remove ${item.name}`}>
                  ✕
                </button>
              </article>
            );
          })}
        </section>

        <aside className="cp-summary" aria-label="Order summary">
          <h2>Summary</h2>
          <dl>
            <div>
              <dt>Subtotal</dt>
              <dd>{formatINR(subtotal)}</dd>
            </div>
            <div>
              <dt>GST ({taxPercent}%)</dt>
              <dd>{formatINR(tax)}</dd>
            </div>
            <div className="cp-total">
              <dt>Total</dt>
              <dd>{formatINR(total)}</dd>
            </div>
          </dl>
          <p className="cp-note">
            Next: add your mobile number and table. You'll then get an{" "}
            <strong>order token</strong> to track it in{" "}
            <button
              type="button"
              className="cp-link"
              onClick={() => navigate("/track")}>
              My orders
            </button>
            .
          </p>
          <button
            type="button"
            className="cp-btn cp-btn--primary"
            onClick={() => navigate("/order")}>
            Continue to details
          </button>
        </aside>
      </div>
    </main>
  );
}
