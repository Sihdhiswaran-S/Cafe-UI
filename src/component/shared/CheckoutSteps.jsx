import "../../Style/OrderBits.css";

const STEPS = [
  { key: "cart", label: "Cart" },
  { key: "details", label: "Your details" },
  { key: "confirmed", label: "Token & tracking" },
];

// Shows where the customer is in the order flow (used on /cart, /order and the confirmation page)
export default function CheckoutSteps({ current }) {
  const idx = STEPS.findIndex((s) => s.key === current);
  return (
    <ol className="cs" aria-label="Order steps">
      {STEPS.map((s, i) => (
        <li
          key={s.key}
          className={`cs-step ${i < idx ? "is-done" : ""} ${i === idx ? "is-current" : ""}`}
          aria-current={i === idx ? "step" : undefined}>
          <span className="cs-dot">{i < idx ? "✓" : i + 1}</span>
          <span className="cs-label">{s.label}</span>
        </li>
      ))}
    </ol>
  );
}
