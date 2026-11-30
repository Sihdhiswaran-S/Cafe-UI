// src/data/foodItems.js
// 30 items: 10 drinks, 10 snacks, 10 desserts.
// stock: 0 = out of stock, 1-5 = low stock, 6+ = in stock

export const CATEGORY_LABELS = [
  { id: "allItems", title: "All Items" },
  { id: "drinks", title: "Drinks" },
  { id: "snacks", title: "Snacks" },
  { id: "desserts", title: "Desserts" },
];

export const FOOD_ITEMS = [
  // ---------- Drinks ----------
  { id: 1,  category: "drinks", name: "Cappuccino",          price: 120, stock: 24, emoji: "☕" },
  { id: 2,  category: "drinks", name: "Filter Coffee",       price: 80,  stock: 30, emoji: "☕" },
  { id: 3,  category: "drinks", name: "Cold Coffee",         price: 140, stock: 18, emoji: "🧋" },
  { id: 4,  category: "drinks", name: "Masala Chai",         price: 50,  stock: 40, emoji: "🍵" },
  { id: 5,  category: "drinks", name: "Green Tea",           price: 70,  stock: 12, emoji: "🍵" },
  { id: 6,  category: "drinks", name: "Fresh Lime Soda",     price: 70,  stock: 4,  emoji: "🍋" },
  { id: 7,  category: "drinks", name: "Mango Smoothie",      price: 150, stock: 15, emoji: "🥭" },
  { id: 8,  category: "drinks", name: "Chocolate Milkshake", price: 160, stock: 10, emoji: "🥤" },
  { id: 9,  category: "drinks", name: "Iced Tea",            price: 110, stock: 0,  emoji: "🧊" },
  { id: 10, category: "drinks", name: "Hot Chocolate",       price: 150, stock: 9,  emoji: "🍫" },

  // ---------- Snacks ----------
  { id: 11, category: "snacks", name: "Veg Sandwich",          price: 90,  stock: 20, emoji: "🥪" },
  { id: 12, category: "snacks", name: "Cheese Grilled Sandwich", price: 120, stock: 14, emoji: "🧀" },
  { id: 13, category: "snacks", name: "French Fries",          price: 100, stock: 25, emoji: "🍟" },
  { id: 14, category: "snacks", name: "Veg Puff",              price: 40,  stock: 3,  emoji: "🥐" },
  { id: 15, category: "snacks", name: "Samosa",                price: 30,  stock: 50, emoji: "🥟" },
  { id: 16, category: "snacks", name: "Paneer Wrap",           price: 160, stock: 11, emoji: "🌯" },
  { id: 17, category: "snacks", name: "Veg Burger",            price: 130, stock: 16, emoji: "🍔" },
  { id: 18, category: "snacks", name: "Garlic Bread",          price: 110, stock: 0,  emoji: "🍞" },
  { id: 19, category: "snacks", name: "Masala Maggi",          price: 90,  stock: 22, emoji: "🍜" },
  { id: 20, category: "snacks", name: "Nachos with Salsa",     price: 140, stock: 8,  emoji: "🌮" },

  // ---------- Desserts ----------
  { id: 21, category: "desserts", name: "Chocolate Brownie",    price: 110, stock: 18, emoji: "🍫" },
  { id: 22, category: "desserts", name: "Blueberry Cheesecake", price: 180, stock: 5,  emoji: "🍰" },
  { id: 23, category: "desserts", name: "Gulab Jamun",          price: 60,  stock: 35, emoji: "🍡" },
  { id: 24, category: "desserts", name: "Vanilla Ice Cream",    price: 80,  stock: 28, emoji: "🍨" },
  { id: 25, category: "desserts", name: "Red Velvet Pastry",    price: 130, stock: 12, emoji: "🧁" },
  { id: 26, category: "desserts", name: "Tiramisu",             price: 190, stock: 6,  emoji: "🍮" },
  { id: 27, category: "desserts", name: "Chocolate Donut",      price: 70,  stock: 2,  emoji: "🍩" },
  { id: 28, category: "desserts", name: "Fruit Salad",          price: 100, stock: 14, emoji: "🍓" },
  { id: 29, category: "desserts", name: "Apple Pie",            price: 140, stock: 0,  emoji: "🥧" },
  { id: 30, category: "desserts", name: "Rasmalai",             price: 90,  stock: 20, emoji: "🥛" },
];
