import { Link } from "react-router-dom";
import { ChefHat, Coffee, ShieldCheck, Zap } from "lucide-react";
import { useStore } from "../../services/storage";
import { settingsStore } from "../../services/settingsService";
import "../../Style/AdminAuth.css";

// Split-screen frame shared by Sign in and Sign up.
export default function AuthShell({ title, subtitle, children, footer }) {
  const settings = useStore(settingsStore);

  return (
    <div className="aa">
      <aside className="aa-hero" aria-hidden="true">
        <div className="aa-hero-top">
          <span className="aa-logo"><Coffee size={22} /></span>
          <strong>{settings.cafeName}</strong>
        </div>

        <div className="aa-hero-copy">
          <h2>Every order, one calm screen.</h2>
          <p>Accept orders, tell customers when they're ready, and keep stock honest — all live.</p>
          <ul>
            <li><Zap size={18} /> Orders arrive the second they're placed</li>
            <li><ChefHat size={18} /> One tap tells the customer to collect</li>
            <li><ShieldCheck size={18} /> Staff-only access with invite codes</li>
          </ul>
        </div>

        <div className="aa-float aa-float--1">☕<span>Order ready</span></div>
        <div className="aa-float aa-float--2">🍰<span>+ ₹180</span></div>
        <div className="aa-float aa-float--3">🥪<span>Preparing</span></div>
      </aside>

      <main className="aa-main">
        <div className="aa-card">
          <header>
            <h1>{title}</h1>
            <p>{subtitle}</p>
          </header>
          {children}
          <footer>{footer}</footer>
          <Link to="/" className="aa-back">← Back to customer app</Link>
        </div>
      </main>
    </div>
  );
}
