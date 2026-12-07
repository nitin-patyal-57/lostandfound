import { Routes, Route, NavLink, Navigate, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useAuth } from "./auth";
import { api } from "./api";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Report from "./pages/Report";
import Search from "./pages/Search";
import ItemDetail from "./pages/ItemDetail";
import Claims from "./pages/Claims";
import Notifications from "./pages/Notifications";
import Admin from "./pages/Admin";
import { Logo } from "./components/Logo";

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    if (!user) return;
    api("/notifications")
      .then((d) => setUnread(d.unread))
      .catch(() => {});
    const t = setInterval(() => {
      api("/notifications").then((d) => setUnread(d.unread)).catch(() => {});
    }, 30000);
    return () => clearInterval(t);
  }, [user]);

  if (!user) return null;

  const initials = user.name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <nav className="nav">
      <div className="nav-inner">
        <NavLink to="/" className="logo-link">
          <Logo size={34} />
        </NavLink>
        <div className="nav-links">
          <NavLink to="/" end>Dashboard</NavLink>
          <NavLink to="/report">Report Item</NavLink>
          <NavLink to="/search">Search</NavLink>
          <NavLink to="/claims">Claims</NavLink>
          <NavLink to="/notifications">
            Notifications {unread > 0 && <span className="badge">{unread}</span>}
          </NavLink>
          {user.role === "admin" && <NavLink to="/admin">Admin</NavLink>}
        </div>
        <div className="nav-user">
          <span className="avatar" aria-hidden>{initials}</span>
          <span className="nav-user-name">{user.name}</span>
          <button
            className="btn secondary sm"
            onClick={() => {
              logout();
              navigate("/login");
            }}
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}

function Protected({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="spinner">Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  const { user, loading } = useAuth();

  if (loading) return <div className="spinner">Loading…</div>;

  return (
    <>
      <Navbar />
      <div className="container">
        <Routes>
          <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
          <Route path="/register" element={user ? <Navigate to="/" replace /> : <Register />} />
          <Route path="/" element={<Protected><Dashboard /></Protected>} />
          <Route path="/report" element={<Protected><Report /></Protected>} />
          <Route path="/search" element={<Protected><Search /></Protected>} />
          <Route path="/items/:id" element={<Protected><ItemDetail /></Protected>} />
          <Route path="/claims" element={<Protected><Claims /></Protected>} />
          <Route path="/notifications" element={<Protected><Notifications /></Protected>} />
          <Route path="/admin" element={<Protected><Admin /></Protected>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </>
  );
}
