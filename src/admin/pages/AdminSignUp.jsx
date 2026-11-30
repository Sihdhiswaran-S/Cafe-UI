import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { AlertCircle, Eye, EyeOff, Loader2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { passwordStrength } from "../../services/authService";
import AuthShell from "../components/AuthShell";

const STRENGTH = ["Too weak", "Weak", "Okay", "Good", "Strong"];

export default function AdminSignUp() {
  const { admin, hasAdmins, signUp } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirm: "",
    cafeName: "",
    inviteCode: "",
  });
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (admin) return <Navigate to="/admin" replace />;

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const strength = passwordStrength(form.password);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await signUp(form);
      navigate("/admin", { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title={hasAdmins ? "Join the team" : "Set up your cafe"}
      subtitle={
        hasAdmins
          ? "Enter the invite code from the cafe owner."
          : "The first account becomes the owner and can invite staff."
      }
      footer={
        <p>
          Already have an account? <Link to="/admin/signin">Sign in</Link>
        </p>
      }
    >
      <form onSubmit={submit} noValidate className="aa-form">
        {error && (
          <div className="aa-error" role="alert">
            <AlertCircle size={18} /> {error}
          </div>
        )}

        <label className="aa-field">
          <span>Full name</span>
          <input value={form.name} onChange={set("name")} autoComplete="name" placeholder="Your name" autoFocus />
        </label>

        <label className="aa-field">
          <span>Email</span>
          <input type="email" value={form.email} onChange={set("email")} autoComplete="email" placeholder="you@cafe.com" />
        </label>

        {hasAdmins ? (
          <label className="aa-field">
            <span>Invite code</span>
            <input
              value={form.inviteCode}
              onChange={set("inviteCode")}
              placeholder="e.g. K7M2QX9A"
              autoCapitalize="characters"
              className="aa-code"
            />
          </label>
        ) : (
          <label className="aa-field">
            <span>Cafe name</span>
            <input value={form.cafeName} onChange={set("cafeName")} placeholder="Shown to customers and on receipts" />
          </label>
        )}

        <label className="aa-field">
          <span>Password</span>
          <div className="aa-pass">
            <input
              type={show ? "text" : "password"}
              value={form.password}
              onChange={set("password")}
              autoComplete="new-password"
              placeholder="8+ characters, letters and numbers"
            />
            <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"}>
              {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {form.password && (
            <div className="aa-meter" aria-live="polite">
              <div className="aa-meter-bars">
                {[1, 2, 3, 4].map((n) => (
                  <i key={n} className={strength >= n ? `on s${strength}` : ""} />
                ))}
              </div>
              <small>{STRENGTH[strength]}</small>
            </div>
          )}
        </label>

        <label className="aa-field">
          <span>Confirm password</span>
          <input
            type={show ? "text" : "password"}
            value={form.confirm}
            onChange={set("confirm")}
            autoComplete="new-password"
            placeholder="Repeat password"
          />
        </label>

        <button type="submit" className="aa-submit" disabled={busy}>
          {busy ? <Loader2 size={18} className="aa-spin" /> : null}
          {busy ? "Creating account…" : hasAdmins ? "Join team" : "Create cafe & account"}
        </button>
      </form>
    </AuthShell>
  );
}
