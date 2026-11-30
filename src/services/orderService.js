import { createStore } from "./storage";
import { menuStore } from "./menuService";
import { notify, clearNotifications } from "./notificationService";
import { normalizePhone } from "./customerService";

export const ORDER_STATUS = {
  NEW: "new",
  PREPARING: "preparing",
  READY: "ready",
  COMPLETED: "completed",
  CANCELLED: "cancelled",
};

export const ordersStore = createStore("cafe_orders", []);
// ids of orders placed from (or claimed on) THIS device, so a customer only sees their own orders
export const myOrdersStore = createStore("cafe_my_orders", []);
// daily token counter: { date: "20261121", last: 41 }  -> resets automatically each day
export const serialStore = createStore("cafe_serial", { date: "", last: 0 });

// ---------- tokens ----------
const pad = (n) => String(n).padStart(3, "0");
export const formatToken = (serial) => `#${pad(serial)}`;
export const tokenOf = (o) => o?.token || o?.id || "";

const dayKey = (d = new Date()) =>
  `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;

function nextSerial() {
  const key = dayKey();
  const cur = serialStore.get();
  const serial = (cur.date === key ? cur.last : 0) + 1;
  serialStore.set({ date: key, last: serial });
  return { serial, key };
}

const makePickupCode = () => String(Math.floor(1000 + Math.random() * 9000));

// ---------- messages the customer receives ----------
const USER_MESSAGES = {
  preparing: {
    tone: "info",
    title: "Order accepted",
    message: (o) => `Token ${tokenOf(o)} is being prepared.`,
  },
  ready: {
    tone: "success",
    title: "Your order is ready! 🎉",
    message: (o) =>
      `Token ${tokenOf(o)} is ready. Please go to the counter and collect it — show pickup code ${o.pickupCode}.`,
  },
  completed: {
    tone: "success",
    title: "Order collected",
    message: (o) => `Thanks for visiting! Enjoy token ${tokenOf(o)}.`,
    silent: true,
  },
  cancelled: {
    tone: "danger",
    title: "Order cancelled",
    message: (o) => `Sorry, token ${tokenOf(o)} was cancelled by the cafe.`,
  },
};

// ---------- create ----------
export function createOrder(order) {
  const menu = menuStore.get();

  // validate against live stock
  for (const line of order.items) {
    const m = menu.find((i) => i.id === line.id);
    if (!m || m.available === false)
      throw new Error(`${line.name} is no longer available.`);
    if (m.stock < line.qty)
      throw new Error(
        m.stock === 0
          ? `${line.name} is out of stock.`
          : `Only ${m.stock} of ${line.name} left.`,
      );
  }

  // reserve stock
  menuStore.set((list) =>
    list.map((m) => {
      const line = order.items.find((i) => i.id === m.id);
      return line ? { ...m, stock: m.stock - line.qty } : m;
    }),
  );

  // unique id + readable daily token, e.g. ORD-20261121-042 / #042
  const { serial, key } = nextSerial();
  const full = {
    ...order,
    id: `ORD-${key}-${pad(serial)}`,
    serial,
    token: formatToken(serial),
    pickupCode: makePickupCode(),
    customerPhone: normalizePhone(order.customerPhone),
    status: ORDER_STATUS.NEW,
    history: [{ status: ORDER_STATUS.NEW, at: order.createdAt }],
  };

  ordersStore.set((list) => [full, ...list]);
  myOrdersStore.set((ids) => [full.id, ...ids]);

  notify({
    audience: "admin",
    orderId: full.id,
    tone: "info",
    title: `New order ${full.token}`,
    message: `${full.customerName} · ${full.itemCount} item${full.itemCount > 1 ? "s" : ""} · ₹${full.total.toFixed(2)} · ${
      full.orderType === "dine-in" ? `Table ${full.tableNo}` : "Takeaway"
    }`,
  });
  notify({
    audience: "user",
    orderId: full.id,
    tone: "info",
    silent: true,
    title: `Order placed · ${full.token}`,
    message: `Your token is ${full.token}. We'll notify you when it's accepted.`,
  });

  return full;
}

// ---------- status changes (admin) ----------
export function updateOrderStatus(id, status, by = "") {
  const order = ordersStore.get().find((o) => o.id === id);
  if (!order || order.status === status) return;

  ordersStore.set((list) =>
    list.map((o) =>
      o.id !== id
        ? o
        : {
            ...o,
            status,
            paymentStatus:
              status === ORDER_STATUS.COMPLETED ? "Paid" : o.paymentStatus,
            history: [
              ...o.history,
              { status, at: new Date().toISOString(), by },
            ],
          },
    ),
  );

  // cancelled -> put the stock back
  if (status === ORDER_STATUS.CANCELLED) {
    menuStore.set((list) =>
      list.map((m) => {
        const line = order.items.find((i) => i.id === m.id);
        return line ? { ...m, stock: m.stock + line.qty } : m;
      }),
    );
  }

  // acknowledge the customer (bell + toast + chime on their screen)
  const msg = USER_MESSAGES[status];
  if (msg) {
    notify({
      audience: "user",
      orderId: id,
      tone: msg.tone,
      silent: msg.silent,
      title: msg.title,
      message: msg.message(order),
    });
  }
}

// ---------- find an order on another device (token + 4-digit pickup code) ----------
export function claimOrder(tokenInput, codeInput) {
  const serial = parseInt(String(tokenInput).replace(/\D/g, ""), 10);
  const code = String(codeInput).replace(/\D/g, "");
  if (!serial || code.length !== 4) return null;
  // orders are newest-first, so a token reused on a later day finds the latest one
  const found = ordersStore
    .get()
    .find((o) => o.serial === serial && o.pickupCode === code);
  if (!found) return null;
  myOrdersStore.set((ids) =>
    ids.includes(found.id) ? ids : [found.id, ...ids],
  );
  return found;
}

export function clearAllOrders() {
  ordersStore.set([]);
  myOrdersStore.set([]);
  serialStore.set({ date: "", last: 0 });
  clearNotifications();
}
