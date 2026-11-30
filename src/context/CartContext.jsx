import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { formatINR } from "../utils/format";
import { settingsStore } from "../services/settingsService";
import { createOrder } from "../services/orderService";
import { useStore } from "../services/storage";

export { formatINR };

const CART_KEY = "cafe_cart";
const ORDER_KEY = "cafe_last_order";

const load = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const save = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable – ignore */
  }
};

const CartContext = createContext(null);

export function CartProvider({ children }) {
  // items: [{ id, name, price, emoji, stock, qty }]
  const [items, setItems] = useState(() => load(CART_KEY, []));
  const [lastOrder, setLastOrder] = useState(() => load(ORDER_KEY, null));
  const settings = useStore(settingsStore);
  const taxPercent = Number(settings.taxPercent) || 0; // edited by admin in Settings

  useEffect(() => save(CART_KEY, items), [items]);
  useEffect(() => save(ORDER_KEY, lastOrder), [lastOrder]);

  const addItem = useCallback((food) => {
    setItems((prev) => {
      const found = prev.find((i) => i.id === food.id);
      if (found) {
        if (found.qty >= food.stock) return prev; // cannot exceed stock
        return prev.map((i) =>
          i.id === food.id ? { ...i, qty: i.qty + 1, stock: food.stock } : i
        );
      }
      return [
        ...prev,
        {
          id: food.id,
          name: food.name,
          price: food.price,
          emoji: food.emoji,
          stock: food.stock,
          qty: 1,
        },
      ];
    });
  }, []);

  const increment = useCallback((id) => {
    setItems((prev) =>
      prev.map((i) =>
        i.id === id && i.qty < i.stock ? { ...i, qty: i.qty + 1 } : i
      )
    );
  }, []);

  const decrement = useCallback((id) => {
    setItems((prev) =>
      prev
        .map((i) => (i.id === id ? { ...i, qty: i.qty - 1 } : i))
        .filter((i) => i.qty > 0)
    );
  }, []);

  const removeItem = useCallback(
    (id) => setItems((prev) => prev.filter((i) => i.id !== id)),
    []
  );

  const clearCart = useCallback(() => setItems([]), []);

  const totals = useMemo(() => {
    const itemCount = items.reduce((s, i) => s + i.qty, 0);
    const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
    const tax = Math.round(subtotal * taxPercent) / 100;
    const total = Math.round((subtotal + tax) * 100) / 100;
    return { itemCount, subtotal, tax, total };
  }, [items, taxPercent]);

  // Turns the cart into a real order the admin can see. Throws if the cafe is
  // closed or an item ran out of stock.
  const placeOrder = useCallback(
    (details) => {
      if (!settingsStore.get().acceptingOrders)
        throw new Error("The cafe is not accepting orders right now.");

      const now = new Date();
      const order = {
        
        createdAt: now.toISOString(),
        items: items.map((i) => ({ ...i })),
        ...totals,
        taxPercent,
        ...details, // customerName, orderType, tableNo, paymentMethod, paymentStatus
      };
      const saved = createOrder(order);
      setLastOrder(saved);
      setItems([]);
      return saved;
    },
    [items, totals, taxPercent]
  );

  const value = {
    items,
    ...totals,
    taxPercent,
    lastOrder,
    addItem,
    increment,
    decrement,
    removeItem,
    clearCart,
    placeOrder,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
