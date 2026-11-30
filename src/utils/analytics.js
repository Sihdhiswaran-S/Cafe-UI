const sameDay = (a, b) =>
  new Date(a).toDateString() === new Date(b).toDateString();
const sum = (arr, fn) => arr.reduce((s, x) => s + fn(x), 0);

export function computeStats(orders, menu) {
  const now = new Date();
  const valid = orders.filter((o) => o.status !== "cancelled");
  const today = valid.filter((o) => sameDay(o.createdAt, now));
  const revenueToday = sum(today, (o) => o.total);

  // last 7 days (oldest -> today)
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const list = valid.filter((o) => sameDay(o.createdAt, d));
    days.push({
      label: d.toLocaleDateString("en-IN", { weekday: "short" }),
      isToday: i === 0,
      revenue: sum(list, (o) => o.total),
      count: list.length,
    });
  }

  const statusCounts = {
    new: 0,
    preparing: 0,
    ready: 0,
    completed: 0,
    cancelled: 0,
  };
  orders.forEach(
    (o) => (statusCounts[o.status] = (statusCounts[o.status] || 0) + 1),
  );

  const byItem = new Map();
  valid.forEach((o) =>
    o.items.forEach((i) => {
      const row = byItem.get(i.id) || {
        id: i.id,
        name: i.name,
        emoji: i.emoji,
        qty: 0,
        revenue: 0,
      };
      row.qty += i.qty;
      row.revenue += i.qty * i.price;
      byItem.set(i.id, row);
    }),
  );
  const topItems = [...byItem.values()]
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 5);

  const lowStock = menu
    .filter((m) => m.available !== false && m.stock <= 5)
    .sort((a, b) => a.stock - b.stock);

  return {
    ordersToday: today.length,
    revenueToday,
    avgOrder: today.length ? revenueToday / today.length : 0,
    needsAttention: statusCounts.new,
    days,
    statusCounts,
    topItems,
    lowStock,
  };
}

export function computeCustomers(orders) {
  const map = new Map();
  orders
    .filter((o) => o.status !== "cancelled")
    .forEach((o) => {
      // the mobile number is the real identity; fall back to name for old orders
      const key = o.customerId || o.customerPhone || (o.customerName || "Guest").trim().toLowerCase();
      const row = map.get(key) || {
        key,
        name: o.customerName || "Guest",
        phone: o.customerPhone || "",
        customerId: o.customerId || "",
        orders: 0,
        spent: 0,
        last: o.createdAt,
      };
      row.orders += 1;
      row.spent += o.total;
      if (new Date(o.createdAt) > new Date(row.last)) row.last = o.createdAt;
      map.set(key, row);
    });
  return [...map.values()].sort((a, b) => b.spent - a.spent);
}
