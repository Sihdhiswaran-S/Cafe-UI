import { useMemo, useState } from "react";
import { Minus, Pencil, Plus, Search, Trash2, UtensilsCrossed } from "lucide-react";
import { useStore } from "../../services/storage";
import { addMenuItem, adjustStock, deleteMenuItem, menuStore, updateMenuItem } from "../../services/menuService";
import { useToast } from "../../context/ToastContext";
import { formatINR } from "../../utils/format";
import ItemModal from "../components/ItemModal";
import "../../Style/AdminMenu.css";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "drinks", label: "Drinks" },
  { id: "snacks", label: "Snacks" },
  { id: "desserts", label: "Desserts" },
];

export default function Menu() {
  const menu = useStore(menuStore);
  const { push } = useToast();
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [modal, setModal] = useState(null); // null | "new" | item
  const [armed, setArmed] = useState(null);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return menu.filter((m) => (filter === "all" || m.category === filter) && (!q || m.name.toLowerCase().includes(q)));
  }, [menu, filter, query]);

  const save = (data) => {
    if (modal === "new") {
      addMenuItem(data);
      push({ title: "Item added", message: data.name, tone: "success", duration: 3000 });
    } else {
      updateMenuItem(modal.id, { ...data, name: data.name.trim() });
      push({ title: "Item updated", message: data.name, tone: "success", duration: 3000 });
    }
    setModal(null);
  };

  return (
    <div className="ad-page">
      <header className="ad-head">
        <div>
          <h1>Menu &amp; stock</h1>
          <p>Changes show to customers immediately. Turn an item off to hide it without deleting.</p>
        </div>
        <button type="button" className="ad-btn ad-btn--primary" onClick={() => setModal("new")}>
          <Plus size={18} /> Add item
        </button>
      </header>

      <div className="menu-tools">
        <div className="ad-tabs" role="tablist" aria-label="Category">
          {FILTERS.map((f) => (
            <button key={f.id} type="button" role="tab" aria-selected={filter === f.id} className={`ad-tab ${filter === f.id ? "is-active" : ""}`} onClick={() => setFilter(f.id)}>
              {f.label}
            </button>
          ))}
        </div>
        <div className="ad-search">
          <Search size={17} />
          <input className="ad-input" placeholder="Search items" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search menu" />
        </div>
      </div>

      <div className="ad-card" style={{ padding: 0 }}>
        {list.length === 0 ? (
          <div className="ad-empty"><UtensilsCrossed size={40} /><strong>No items found</strong><span>Adjust the filter or add a new item.</span></div>
        ) : (
          <div className="ad-table-wrap">
            <table className="ad-table menu-table">
              <thead>
                <tr><th>Item</th><th>Category</th><th className="r">Price</th><th>Stock</th><th>Available</th><th className="r">Actions</th></tr>
              </thead>
              <tbody>
                {list.map((m) => (
                  <tr key={m.id} className={m.available === false ? "is-off" : ""}>
                    <td><span className="menu-name"><span className="menu-emoji">{m.emoji}</span>{m.name}</span></td>
                    <td style={{ textTransform: "capitalize" }}>{m.category}</td>
                    <td className="r num">{formatINR(m.price)}</td>
                    <td>
                      <div className="menu-stepper">
                        <button type="button" onClick={() => adjustStock(m.id, -1)} aria-label={`Decrease ${m.name} stock`}><Minus size={14} /></button>
                        <output className={`num ${m.stock === 0 ? "is-out" : m.stock <= 5 ? "is-low" : ""}`}>{m.stock}</output>
                        <button type="button" onClick={() => adjustStock(m.id, 1)} aria-label={`Increase ${m.name} stock`}><Plus size={14} /></button>
                      </div>
                    </td>
                    <td>
                      <span className="ad-switch">
                        <input type="checkbox" role="switch" checked={m.available !== false} onChange={(e) => updateMenuItem(m.id, { available: e.target.checked })} aria-label={`${m.name} available`} />
                        <i />
                      </span>
                    </td>
                    <td className="r">
                      <div className="menu-actions">
                        <button type="button" className="ad-icon-btn" onClick={() => setModal(m)} aria-label={`Edit ${m.name}`}><Pencil size={16} /></button>
                        <button
                          type="button"
                          className={`ad-icon-btn menu-del ${armed === m.id ? "is-armed" : ""}`}
                          onClick={() => {
                            if (armed === m.id) { deleteMenuItem(m.id); setArmed(null); } else setArmed(m.id);
                          }}
                          onBlur={() => setArmed((a) => (a === m.id ? null : a))}
                          aria-label={armed === m.id ? `Confirm delete ${m.name}` : `Delete ${m.name}`}
                          title={armed === m.id ? "Click again to delete" : "Delete"}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modal && <ItemModal item={modal === "new" ? null : modal} onSave={save} onClose={() => setModal(null)} />}
    </div>
  );
}
