import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { AlertCircle, Eye, EyeOff, Loader2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import AuthShell from "../components/AuthShell";

export default function AdminSignIn() {
  const { admin, hasAdmins, signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (admin) return <Navigate to="/admin" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await signIn({ email, password, remember });
      navigate(location.state?.from || "/admin", { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to manage orders and the menu."
      footer={
        <p>
          {hasAdmins ? "Have an invite code? " : "First time here? "}
          <Link to="/admin/signup">{hasAdmins ? "Create a staff account" : "Set up your cafe"}</Link>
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
          <span>Email</span>
          <input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@cafe.com"
            autoFocus
          />
        </label>

        <label className="aa-field">
          <span>Password</span>
          <div className="aa-pass">
            <input
              type={show ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
            <button
              type="button"
              onClick={() => setShow((s) => !s)}
              aria-label={show ? "Hide password" : "Show password"}
            >
              {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </label>

        <label className="aa-check">
          <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
          <span>Keep me signed in for 30 days</span>
        </label>

        <button type="submit" className="aa-submit" disabled={busy}>
          {busy ? <Loader2 size={18} className="aa-spin" /> : null}
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </AuthShell>
  );
}
