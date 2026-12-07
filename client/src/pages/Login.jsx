import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../auth";
import { Logo } from "../components/Logo";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const d = await api("/auth/login", { method: "POST", body: form });
      login(d.token, d.user);
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-split">
      <aside className="auth-art">
        <img src="/art/hero.svg" alt="Campus lost and found illustration" />
        <div className="auth-art-copy">
          <h2>Lost something on campus?</h2>
          <p>
            Report it once. CampusFind’s AI matching compares category, brand, colour,
            location and description to notify you when a potential match appears.
          </p>
          <ul>
            <li>Structured lost &amp; found reports</li>
            <li>90%+ compatibility alerts</li>
            <li>Secure claim &amp; return workflow</li>
          </ul>
        </div>
      </aside>

      <main className="auth-panel">
        <div className="auth-card2">
          <Logo size={44} />
          <h1>Welcome back</h1>
          <p className="sub">Sign in to report and find lost items on campus</p>

          <form className="form" onSubmit={submit}>
            {error && <div className="form-error">{error}</div>}
            <div className="field">
              <label>Email</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@college.edu"
              />
            </div>
            <div className="field">
              <label>Password</label>
              <input
                type="password"
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••"
              />
            </div>
            <button className="btn btn-lg" disabled={busy}>
              {busy ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <div className="auth-switch">
            New here? <Link to="/register">Create an account</Link>
          </div>
          <div className="auth-hint">
            Demo admin · admin@campusfind.edu / admin123
          </div>
        </div>
      </main>
    </div>
  );
}
