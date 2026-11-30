import { createStore } from "./storage";
import { FOOD_ITEMS } from "../data/foodItems";

const defaults = () => FOOD_ITEMS.map((i) => ({ ...i, available: true }));

export const menuStore = createStore("cafe_menu", defaults());

export function addMenuItem({ name, category, price, stock, emoji }) {
  menuStore.set((menu) => {
    const id = Math.max(0, ...menu.map((m) => m.id)) + 1;
    return [
      ...menu,
      { id, name: name.trim(), category, price: Number(price), stock: Number(stock), emoji: emoji || "🍽️", available: true },
    ];
  });
}

export const updateMenuItem = (id, patch) =>
  menuStore.set((menu) => menu.map((m) => (m.id === id ? { ...m, ...patch } : m)));

export const adjustStock = (id, delta) =>
  menuStore.set((menu) =>
    menu.map((m) => (m.id === id ? { ...m, stock: Math.max(0, m.stock + delta) } : m))
  );

export const deleteMenuItem = (id) =>
  menuStore.set((menu) => menu.filter((m) => m.id !== id));

export const resetMenu = () => menuStore.set(defaults());
