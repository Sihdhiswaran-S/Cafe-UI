import { useEffect, useState } from "react";
import { Copy, RefreshCw } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { useStore } from "../../services/storage";
import { generateInviteCode, settingsStore, updateSettings } from "../../services/settingsService";
import { clearAllOrders } from "../../services/orderService";
import { resetMenu } from "../../services/menuService";
import "../../Style/AdminSettings.css";

export default function Settings() {
  const { admin, admins } = useAuth();
  const { push } = useToast();
  const settings = useStore(settingsStore);
  const [form, setForm] = useState(settings);
  const [armed, setArmed] = useState(null);

  useEffect(() => setForm(settings), [settings]);

  if (admin.role !== "owner") {
    return <div className="ad-card ad-empty"><strong>Owner access only</strong><span>Ask the cafe owner to change these settings.</span></div>;
  }

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const save = (e) => {
    e.preventDefault();
    const tax = Number(form.taxPercent);
    if (!form.cafeName.trim()) return push({ title: "Cafe name is required", tone: "danger", duration: 3500 });
    if (!(tax >= 0 && tax <= 40)) return push({ title: "GST must be between 0 and 40%", tone: "danger", duration: 3500 });
    updateSettings({
      cafeName: form.cafeName.trim(),
      address: form.address.trim(),
      phone: form.phone.trim(),
      gstin: form.gstin.trim().toUpperCase(),
      taxPercent: tax,
    });
    push({ title: "Settings saved", message: "Receipts and totals now use these details.", tone: "success", duration: 3500 });
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(settings.inviteCode);
      push({ title: "Invite code copied", tone: "success", duration: 2500 });
    } catch {
      push({ title: "Couldn't copy", message: "Select the code and copy it manually.", tone: "warning", duration: 3500 });
    }
  };

  const danger = (key, run, done) => {
    if (armed !== key) return setArmed(key);
    run();
    setArmed(null);
    push({ title: done, tone: "success", duration: 3000 });
  };

  return (
    <div className="ad-page set">
      <header className="ad-head">
        <div>
          <h1>Settings</h1>
          <p>Cafe details appear on every E-Bill. GST applies to new orders.</p>
        </div>
      </header>

      <form className="ad-card" onSubmit={save}>
        <h2>Cafe &amp; receipt</h2>
        <div className="set-form">
          <label className="ad-field">
            <span>Cafe name</span>
            <input className="ad-input" value={form.cafeName} onChange={set("cafeName")} />
          </label>
          <label className="ad-field">
            <span>Phone</span>
            <input className="ad-input" value={form.phone} onChange={set("phone")} placeholder="+91 …" />
          </label>
          <label className="ad-field set-wide">
            <span>Address</span>
            <input className="ad-input" value={form.address} onChange={set("address")} />
          </label>
          <label className="ad-field">
            <span>GSTIN</span>
            <input className="ad-input num" value={form.gstin} onChange={set("gstin")} placeholder="29ABCDE1234F1Z5" />
          </label>
          <label className="ad-field">
            <span>GST rate (%)</span>
            <input className="ad-input num" type="number" min="0" max="40" step="0.5" value={form.taxPercent} onChange={set("taxPercent")} />
          </label>
        </div>
        <div className="set-actions">
          <button type="submit" className="ad-btn ad-btn--primary">Save changes</button>
        </div>
      </form>

      <section className="ad-card">
        <h2>Team access</h2>
        <p className="set-note">Share this code with staff. They enter it on the sign-up page to create their own login.</p>
        <div className="set-invite">
          <code className="num">{settings.inviteCode || "—"}</code>
          <button type="button" className="ad-btn ad-btn--sm" onClick={copy}><Copy size={15} /> Copy</button>
          <button
            type="button"
            className="ad-btn ad-btn--sm"
            onClick={() => { updateSettings({ inviteCode: generateInviteCode() }); push({ title: "New invite code generated", message: "The old code no longer works.", tone: "success", duration: 3000 }); }}
          >
            <RefreshCw size={15} /> Regenerate
          </button>
        </div>

        <ul className="set-team">
          {admins.map((a) => (
            <li key={a.id}>
              <span className="set-avatar">{a.name.charAt(0).toUpperCase()}</span>
              <div><strong>{a.name}</strong><small>{a.email}</small></div>
              <span className={`ad-badge ad-badge--${a.role}`}>{a.role}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="ad-card">
        <h2>Test data</h2>
        <p className="set-note">Handy while developing. Click once to arm, again to confirm.</p>
        <div className="set-actions set-actions--left">
          <button type="button" className={`ad-btn ad-btn--danger ${armed === "orders" ? "is-armed" : ""}`} onClick={() => danger("orders", clearAllOrders, "Orders and notifications cleared")} onBlur={() => setArmed(null)}>
            {armed === "orders" ? "Confirm: clear all orders" : "Clear all orders"}
          </button>
          <button type="button" className={`ad-btn ad-btn--danger ${armed === "menu" ? "is-armed" : ""}`} onClick={() => danger("menu", resetMenu, "Menu reset to defaults")} onBlur={() => setArmed(null)}>
            {armed === "menu" ? "Confirm: reset menu" : "Reset menu to defaults"}
          </button>
        </div>
      </section>
    </div>
  );
}
