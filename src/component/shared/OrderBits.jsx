import { maskPhone } from "../../services/customerService";
import { tokenOf } from "../../services/orderService";
import "../../Style/OrderBits.css";

// Customer-facing wording for each status (same words on every screen)
export const STATUS_TEXT = {
  new: "Waiting for cafe",
  preparing: "Preparing",
  ready: "Ready to collect",
  completed: "Collected",
  cancelled: "Cancelled",
};

export function TokenBadge({ order, size = "md" }) {
  return (
    <span
      className={`ob-token ob-token--${size}`}
      aria-label={`Order token ${tokenOf(order)}`}>
      <small>Token</small>
      <strong className="num">{tokenOf(order)}</strong>
    </span>
  );
}

export function StatusChip({ status }) {
  return (
    <span className={`ob-chip ob-chip--${status}`}>
      {STATUS_TEXT[status] || status}
    </span>
  );
}

// The same facts, in the same order, everywhere: type · payment · customer · pickup code
export function OrderFacts({ order }) {
  const where =
    order.orderType === "dine-in"
      ? `Dine-in · Table ${order.tableNo}`
      : "Takeaway";
  return (
    <dl className="ob-facts">
      <div>
        <dt>Order type</dt>
        <dd>{where}</dd>
      </div>
      <div>
        <dt>Payment</dt>
        <dd>
          {order.paymentMethod}{" "}
          <span
            className={`ob-pay ob-pay--${order.paymentStatus === "Paid" ? "paid" : "pending"}`}>
            {order.paymentStatus}
          </span>
        </dd>
      </div>
      <div>
        <dt>Customer</dt>
        <dd>
          {order.customerName} ·{" "}
          <span className="num">
            {order.customerId || maskPhone(order.customerPhone)}
          </span>
        </dd>
      </div>
      {order.pickupCode && (
        <div>
          <dt>Pickup code</dt>
          <dd className="num ob-code">{order.pickupCode}</dd>
        </div>
      )}
    </dl>
  );
}
