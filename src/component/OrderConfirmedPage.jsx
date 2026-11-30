import { Link, Navigate, useParams } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import { formatINR } from "../utils/format";
import { useStore } from "../services/storage";
import { ordersStore } from "../services/orderService";
import { OrderFacts, StatusChip, TokenBadge } from "./shared/OrderBits";
import CheckoutSteps from "./shared/CheckoutSteps";
import "../Style/OrderConfirmed.css";

// Shown right after an order is created: token first, then everything the customer needs.
export default function OrderConfirmedPage() {
  const { orderId } = useParams();
  const orders = useStore(ordersStore);
  const order = orders.find((o) => o.id === orderId);

  if (!order) return <Navigate to="/track" replace />;

  return (
    <main className="oc">
      <CheckoutSteps current="confirmed" />

      <section className="oc-hero">
        <CheckCircle2 size={40} className="oc-check" />
        <h1>Order placed!</h1>
        <p>
          Remember your token — we'll call it out and notify you here when it's
          ready.
        </p>
        <TokenBadge order={order} size="lg" />
        <div className="oc-status">
          <StatusChip status={order.status} />
          <span>
            Order ID <b className="num">{order.id}</b>
          </span>
        </div>
      </section>

      <section className="oc-card">
        <h2>Order details</h2>
        <OrderFacts order={order} />

        <ul className="oc-items">
          {order.items.map((i) => (
            <li key={i.id}>
              <span>
                {i.emoji} {i.name} <em className="num">× {i.qty}</em>
              </span>
              <span className="num">{formatINR(i.price * i.qty)}</span>
            </li>
          ))}
          <li className="oc-total">
            <span>Total (incl. GST)</span>
            <span className="num">{formatINR(order.total)}</span>
          </li>
        </ul>
      </section>

      <div className="oc-actions">
        <Link to="/track" className="oc-btn oc-btn--primary">
          Track this order
        </Link>
        <Link to={`/ebill/${order.id}`} className="oc-btn">
          View E-Bill
        </Link>
        <Link to="/food/allItems" className="oc-btn">
          Order more
        </Link>
      </div>
    </main>
  );
}
