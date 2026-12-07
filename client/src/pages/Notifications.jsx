import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { Empty } from "./ItemCard";

export default function Notifications() {
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);

  const load = () =>
    api("/notifications")
      .then((d) => {
        setItems(d.notifications);
        setUnread(d.unread);
      })
      .catch(() => {})
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const markAll = async () => {
    await api("/notifications/read-all", { method: "PATCH" });
    load();
  };

  const open = async (n) => {
    if (!n.read) {
      await api(`/notifications/${n._id}/read`, { method: "PATCH" }).catch(() => {});
    }
    load();
  };

  return (
    <div>
      <div className="page-hero">
        <div>
          <h1 className="page-title">Notifications</h1>
          <p className="page-sub">Potential matches and claim updates arrive here.</p>
        </div>
        <div className="page-hero-side">
          {unread > 0 && (
            <button className="btn secondary sm" onClick={markAll}>
              Mark all as read
            </button>
          )}
          <img src="/art/empty.svg" alt="" className="page-hero-art" />
        </div>
      </div>

      <div className="card" style={{ padding: 0, marginTop: 16 }}>
        {loading ? (
          <div className="spinner">Loading…</div>
        ) : items.length === 0 ? (
          <Empty title="No notifications" text="Potential matches and claim updates will appear here." />
        ) : (
          items.map((n) => (
            <Link
              key={n._id}
              to={n.item ? `/items/${n.item._id}` : "/"}
              className={`notif ${n.read ? "" : "unread"}`}
              onClick={() => open(n)}
            >
              <div className={`notif-dot ${n.read ? "read" : ""}`} />
              <div style={{ flex: 1 }}>
                <h4>{n.title}</h4>
                <p>{n.body}</p>
                <time>{new Date(n.createdAt).toLocaleString()}</time>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
