import { useMemo, useState } from "react";
import { Search, Users } from "lucide-react";
import { useStore } from "../../services/storage";
import { ordersStore } from "../../services/orderService";
import { computeCustomers } from "../../utils/analytics";
import { formatINR, timeAgo } from "../../utils/format";

// Customers are built from order history. Each device has its own customer ID,
// so two guests with the same name stay separate.
export default function Customers() {
  const orders = useStore(ordersStore);
  const [query, setQuery] = useState("");

  const customers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return computeCustomers(orders).filter(
      (c) =>
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.customerId.toLowerCase().includes(q),
    );
  }, [orders, query]);

  return (
    <div className="ad-page">
      <header className="ad-head">
        <div>
          <h1>Customers</h1>
          <p>
            Grouped by customer ID, so two people with the same name stay
            separate.
          </p>
        </div>
        <div className="ad-search">
          <Search size={17} />
          <input
            className="ad-input"
            placeholder="Search name or customer ID"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search customers"
          />
        </div>
      </header>

      <div className="ad-card" style={{ padding: 0 }}>
        {customers.length === 0 ? (
          <div className="ad-empty">
            <Users size={40} />
            <strong>No customers yet</strong>
            <span>They'll show up after the first order.</span>
          </div>
        ) : (
          <div className="ad-table-wrap">
            <table className="ad-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Customer ID</th>
                  <th className="r">Orders</th>
                  <th className="r">Total spent</th>
                  <th>Last order</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((c) => (
                  <tr key={c.key}>
                    <td>
                      <strong>{c.name}</strong>
                    </td>
                    <td className="num">{c.customerId || "—"}</td>
                    <td className="r num">{c.orders}</td>
                    <td className="r num">{formatINR(c.spent)}</td>
                    <td>{timeAgo(c.last)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
