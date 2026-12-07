import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../auth";
import { Logo } from "../components/Logo";

export default function Register() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", rollNo: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const d = await api("/auth/register", { method: "POST", body: form });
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
          <h2>Join your campus network</h2>
          <p>
            Students, finders and admins use one shared board — so wallet IDs, earphones
            and chargers stop getting lost in chat groups.
          </p>
          <ul>
            <li>Free for students</li>
            <li>Image uploads supported</li>
            <li>Traceable claim history</li>
          </ul>
        </div>
      </aside>

      <main className="auth-panel">
        <div className="auth-card2">
          <Logo size={44} />
          <h1>Create account</h1>
          <p className="sub">Join CampusFind to report and claim lost items</p>

          <form className="form" onSubmit={submit}>
            {error && <div className="form-error">{error}</div>}
            <div className="field">
              <label>Full name</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Your name"
              />
            </div>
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
              <label>Roll number (optional)</label>
              <input
                value={form.rollNo}
                onChange={(e) => setForm({ ...form, rollNo: e.target.value })}
                placeholder="2418763"
              />
            </div>
            <div className="field">
              <label>Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="At least 6 characters"
              />
            </div>
            <button className="btn btn-lg" disabled={busy}>
              {busy ? "Creating…" : "Create account"}
            </button>
          </form>

          <div className="auth-switch">
            Already registered? <Link to="/login">Sign in</Link>
          </div>
        </div>
      </main>
    </div>
  );
}
