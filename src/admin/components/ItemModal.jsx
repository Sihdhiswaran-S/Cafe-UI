import { useEffect, useState } from "react";
import { X } from "lucide-react";

const CATEGORIES = [
  { id: "drinks", label: "Drinks" },
  { id: "snacks", label: "Snacks" },
  { id: "desserts", label: "Desserts" },
];

const EMOJIS = ["☕", "🍵", "🥤", "🧋", "🥪", "🍟", "🍔", "🌯", "🍰", "🍩", "🍨", "🍫"];

// Add (item = null) or edit (item = existing) a menu item.
export default function ItemModal({ item, onSave, onClose }) {
  const [form, setForm] = useState({
    name: item?.name ?? "",
    category: item?.category ?? "drinks",
    price: item?.price ?? "",
    stock: item?.stock ?? 20,
    emoji: item?.emoji ?? "🍽️",
  });
  const [error, setError] = useState("");

  useEffect(() => {
    const esc = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [onClose]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return setError("Give the item a name.");
    if (!(Number(form.price) > 0)) return setError("Enter a price greater than 0.");
    if (!(Number.isInteger(Number(form.stock)) && Number(form.stock) >= 0)) return setError("Stock must be a whole number (0 or more).");
    onSave({ ...form, price: Number(form.price), stock: Number(form.stock) });
  };

  return (
    <div className="ad-overlay" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="ad-modal" role="dialog" aria-modal="true" aria-label={item ? "Edit item" : "Add item"}>
        <header>
          <h2>{item ? "Edit item" : "Add menu item"}</h2>
          <button type="button" className="ad-icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </header>

        <form onSubmit={submit} noValidate>
          <label className="ad-field">
            <span>Name</span>
            <input className="ad-input" value={form.name} onChange={set("name")} placeholder="e.g. Cold Brew" autoFocus />
          </label>

          <div className="ad-grid-2">
            <label className="ad-field">
              <span>Category</span>
              <select className="ad-select" value={form.category} onChange={set("category")}>
                {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select>
            </label>
            <label className="ad-field">
              <span>Price (₹)</span>
              <input className="ad-input num" type="number" min="1" step="1" value={form.price} onChange={set("price")} />
            </label>
          </div>

          <div className="ad-grid-2">
            <label className="ad-field">
              <span>Stock</span>
              <input className="ad-input num" type="number" min="0" step="1" value={form.stock} onChange={set("stock")} />
            </label>
            <label className="ad-field">
              <span>Emoji</span>
              <input className="ad-input" value={form.emoji} onChange={set("emoji")} maxLength={4} />
            </label>
          </div>

          <div className="menu-emojis" aria-label="Pick an emoji">
            {EMOJIS.map((e) => (
              <button key={e} type="button" className={form.emoji === e ? "is-active" : ""} onClick={() => setForm((f) => ({ ...f, emoji: e }))}>{e}</button>
            ))}
          </div>

          {error && <p className="ad-form-error" role="alert">{error}</p>}

          <footer>
            <button type="button" className="ad-btn" onClick={onClose}>Cancel</button>
            <button type="submit" className="ad-btn ad-btn--primary">{item ? "Save changes" : "Add item"}</button>
          </footer>
        </form>
      </div>
    </div>
  );
}
