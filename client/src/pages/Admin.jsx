import { useEffect, useState } from "react";
import { api } from "../api";
import { useAuth } from "../auth";
import { Empty } from "./ItemCard";

export default function Admin() {
  const { user } = useAuth();
  const [tab, setTab] = useState("users");
  const [users, setUsers] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const [u, i] = await Promise.all([api("/admin/users"), api("/admin/items")]);
      setUsers(u.users);
      setItems(i.items);
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === "admin") load();
  }, [user]);

  if (user?.role !== "admin") {
    return <Empty title="Admin access required" text="Sign in with an administrator account to view this page." />;
  }

  const deleteUser = async (id) => {
    if (!confirm("Delete this user and all their reports?")) return;
    try {
      await api(`/admin/users/${id}`, { method: "DELETE" });
      load();
    } catch (err) {
      alert(err.message);
    }
  };

  const deleteItem = async (id) => {
    if (!confirm("Delete this report?")) return;
    try {
      await api(`/admin/items/${id}`, { method: "DELETE" });
      load();
    } catch (err) {
      alert(err.message);
    }
  };

  const toggleRole = async (u) => {
    try {
      await api(`/admin/users/${u._id}`, {
        method: "PATCH",
        body: { role: u.role === "admin" ? "student" : "admin" },
      });
      load();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div>
      <h1 className="page-title">Admin panel</h1>
      <p className="page-sub">Manage users and item reports.</p>

      <div className="tabs">
        <button className={`tab ${tab === "users" ? "active" : ""}`} onClick={() => setTab("users")}>
          Users ({users.length})
        </button>
        <button className={`tab ${tab === "items" ? "active" : ""}`} onClick={() => setTab("items")}>
          Reports ({items.length})
        </button>
      </div>

      {loading ? (
        <div className="spinner">Loading…</div>
      ) : tab === "users" ? (
        users.length === 0 ? (
          <Empty title="No users" text="Registered users will appear here." />
        ) : (
          <div className="card" style={{ padding: 0, overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: ".92rem" }}>
              <thead>
                <tr style={{ textAlign: "left", borderBottom: "1px solid #e4e8f0" }}>
                  <th style={{ padding: "12px 16px" }}>Name</th>
                  <th style={{ padding: "12px 16px" }}>Email</th>
                  <th style={{ padding: "12px 16px" }}>Roll No</th>
                  <th style={{ padding: "12px 16px" }}>Role</th>
                  <th style={{ padding: "12px 16px" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id} style={{ borderBottom: "1px solid #f0f2f8" }}>
                    <td style={{ padding: "12px 16px" }}>{u.name}</td>
                    <td style={{ padding: "12px 16px" }}>{u.email}</td>
                    <td style={{ padding: "12px 16px" }}>{u.rollNo || "—"}</td>
                    <td style={{ padding: "12px 16px" }}>
                      <span className={`pill ${u.role === "admin" ? "approved" : "found"}`}>{u.role}</span>
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button className="btn secondary sm" onClick={() => toggleRole(u)}>
                          {u.role === "admin" ? "Make student" : "Make admin"}
                        </button>
                        <button className="btn danger sm" onClick={() => deleteUser(u._id)}>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : items.length === 0 ? (
          <Empty title="No reports" text="Item reports will appear here." />
      ) : (
        <div className="card" style={{ padding: 0, overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: ".92rem" }}>
            <thead>
              <tr style={{ textAlign: "left", borderBottom: "1px solid #e4e8f0" }}>
                <th style={{ padding: "12px 16px" }}>Title</th>
                <th style={{ padding: "12px 16px" }}>Type</th>
                <th style={{ padding: "12px 16px" }}>Category</th>
                <th style={{ padding: "12px 16px" }}>Status</th>
                <th style={{ padding: "12px 16px" }}>Owner</th>
                <th style={{ padding: "12px 16px" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((i) => (
                <tr key={i._id} style={{ borderBottom: "1px solid #f0f2f8" }}>
                  <td style={{ padding: "12px 16px" }}>{i.title}</td>
                  <td style={{ padding: "12px 16px" }}>{i.type}</td>
                  <td style={{ padding: "12px 16px" }}>{i.category}</td>
                  <td style={{ padding: "12px 16px" }}>
                    <span className={`pill ${i.status.toLowerCase().replace(/\s+/g, "-")}`}>{i.status}</span>
                  </td>
                  <td style={{ padding: "12px 16px" }}>{i.owner?.name || "—"}</td>
                  <td style={{ padding: "12px 16px" }}>
                    <button className="btn danger sm" onClick={() => deleteItem(i._id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
