import { useMemo, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { CATEGORY_LABELS } from "../data/foodItems";
import { menuStore } from "../services/menuService";
import { settingsStore } from "../services/settingsService";
import { useStore } from "../services/storage";
import { formatINR, useCart } from "../context/CartContext";
import "../Style/FoodPage.css";

const stockInfo = (stock) => {
  if (stock === 0) return { label: "Out of stock", tone: "out" };
  if (stock <= 5) return { label: `Low stock · ${stock} left`, tone: "low" };
  return { label: "In stock", tone: "in" };
};

function FoodCard({ item, inCart, closed, onAdd }) {
  const ref = useRef(null);
  const status = stockInfo(item.stock);
  const disabled = item.stock === 0 || inCart >= item.stock || closed;

  const handleMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--rx", `${(-y * 8).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${(x * 8).toFixed(2)}deg`);
    el.style.setProperty("--sx", `${(x * 100).toFixed(1)}%`);
  };

  const handleLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
    el.style.setProperty("--sx", "-60%");
  };

  return (
    <article
      ref={ref}
      className={`fp-card ${disabled ? "is-disabled" : ""}`}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
    >
      <span className={`fp-stock fp-stock--${status.tone}`}>{status.label}</span>
      <div className="fp-emoji" aria-hidden="true">
        {item.emoji}
      </div>
      <h3 className="fp-name">{item.name}</h3>
      <div className="fp-row">
        <span className="fp-price">₹{item.price.toFixed(2)}</span>
        <button
          type="button"
          className="fp-add"
          disabled={disabled}
          onClick={() => onAdd?.(item)}
          aria-label={`Add ${item.name}`}
        >
          {inCart > 0 ? `Add · ${inCart}` : "Add"}
        </button>
      </div>
      <span className="fp-sheen" aria-hidden="true" />
    </article>
  );
}

export default function FoodPage() {
  const { category = "allItems" } = useParams();
  const navigate = useNavigate();
  const { items: cartItems, itemCount, total, addItem } = useCart();
  const qtyInCart = (id) => cartItems.find((c) => c.id === id)?.qty ?? 0;

  // live menu managed by the admin (price, stock, availability)
  const menu = useStore(menuStore);
  const settings = useStore(settingsStore);
  const closed = !settings.acceptingOrders;
  const catalog = useMemo(
    () => menu.map((i) => (i.available === false ? { ...i, stock: 0 } : i)),
    [menu]
  );

  const activeCategory = CATEGORY_LABELS.some((c) => c.id === category)
    ? category
    : "allItems";

  const items = useMemo(
    () =>
      activeCategory === "allItems"
        ? catalog
        : catalog.filter((i) => i.category === activeCategory),
    [activeCategory, catalog]
  );

  const activeTitle = CATEGORY_LABELS.find((c) => c.id === activeCategory).title;

  return (
    <main className="fp">
      <header className="fp-header">
        <button type="button" className="fp-back" onClick={() => navigate("/")}>
          ← Home
        </button>
        <div>
          <h1>{activeTitle}</h1>
          <p>{items.length} items</p>
        </div>
      </header>

      {closed && (
        <div className="fp-closed" role="status">
          We're not taking orders right now. You can still browse the menu.
        </div>
      )}

      <nav className="fp-pills" aria-label="Categories">
        {CATEGORY_LABELS.map((c) => (
          <button
            key={c.id}
            type="button"
            className={`fp-pill ${c.id === activeCategory ? "is-active" : ""}`}
            aria-pressed={c.id === activeCategory}
            onClick={() => navigate(`/food/${c.id}`)}
          >
            {c.title}
          </button>
        ))}
      </nav>

      <section className="fp-grid" aria-label={`${activeTitle} menu`}>
        {items.map((item) => (
          <FoodCard
            key={item.id}
            item={item}
            inCart={qtyInCart(item.id)}
            closed={closed}
            onAdd={addItem}
          />
        ))}
      </section>

      {itemCount > 0 && (
        <button type="button" className="fp-cartbar" onClick={() => navigate("/cart")}>
          <span>
            View cart · {itemCount} {itemCount === 1 ? "item" : "items"}
          </span>
          <strong>{formatINR(total)}</strong>
        </button>
      )}
    </main>
  );
}
