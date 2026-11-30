import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../Style/UserHomePage.css";

/*
  Edit this list to change the circles. Add / replace `image` with your own
  file, e.g. import drinks from "./assets/drinks.jpg"
  The `id` must match the ids used in data/foodItems.js
  (drinks, snacks, desserts, allItems).
*/
const CATEGORIES = [
  {
    id: "drinks",
    title: "Drinks",
    emoji: "☕",
    image:
      "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "snacks",
    title: "Snacks",
    emoji: "🥪",
    image:
      "https://images.unsplash.com/photo-1606755962773-d324e0a13086?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "desserts",
    title: "Desserts",
    emoji: "🍰",
    image:
      "https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "allItems",
    title: "All Items",
    emoji: "🍽️",
    image:
      "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=600&q=80",
  },
];

function CategoryCircle({ item, onSelect }) {
  const ref = useRef(null);
  const [imgFailed, setImgFailed] = useState(false);

  const handleMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--rx", `${(-y * 12).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${(x * 12).toFixed(2)}deg`);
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
    <button
      type="button"
      className="uhp-item"
      onClick={() => onSelect(item.id)}
      aria-label={`Browse ${item.title}`}
    >
      <span
        ref={ref}
        className="uhp-circle"
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
      >
        {imgFailed ? (
          <span className="uhp-fallback" aria-hidden="true">
            {item.emoji}
          </span>
        ) : (
          <img
            src={item.image}
            alt=""
            loading="lazy"
            onError={() => setImgFailed(true)}
          />
        )}
        <span className="uhp-sheen" aria-hidden="true" />
      </span>
      <span className="uhp-title">{item.title}</span>
    </button>
  );
}

export default function UserHomePage({ categories = CATEGORIES }) {
  const navigate = useNavigate();

  // Click a circle -> go to /food/<category id>
  const handleSelect = (id) => navigate(`/food/${id}`);

  return (
    <main className="uhp">
      <header className="uhp-header">
        <h1>What would you like?</h1>
        <p>Pick a category to start your order.</p>
      </header>

      <section className="uhp-grid" aria-label="Menu categories">
        {categories.map((c) => (
          <CategoryCircle key={c.id} item={c} onSelect={handleSelect} />
        ))}
      </section>
    </main>
  );
}
