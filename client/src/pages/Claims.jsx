import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { Empty } from "./ItemCard";

export default function Claims() {
  const [tab, setTab] = useState("received");
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const path = tab === "received" ? "/claims/received" : "/claims/mine";
    api(path)
      .then((d) => setClaims(d.claims))
      .catch(() => setClaims([]))
      .finally(() => setLoading(false));
  }, [tab]);

  const respond = async (id, status) => {
    const responseNote = status === "Rejected" ? prompt("Reason (optional):") || "" : "";
    try {
      await api(`/claims/${id}`, { method: "PATCH", body: { status, responseNote } });
      setClaims((prev) =>
        prev.map((c) => (c._id === id ? { ...c, status, responseNote } : c))
      );
    } catch (err) {
      alert(err.message);
    }
  };

  const markReturned = async (id) => {
    try {
      await api(`/claims/${id}/return`, { method: "POST" });
      setClaims((prev) => prev.map((c) => (c._id === id ? { ...c, item: { ...c.item, status: "Returned" } } : c)));
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div>
      <h1 className="page-title">Claims</h1>
      <p className="page-sub">Review claim requests on your found items, or track claims you've made.</p>

      <div className="tabs">
        <button className={`tab ${tab === "received" ? "active" : ""}`} onClick={() => setTab("received")}>
          Received
        </button>
        <button className={`tab ${tab === "mine" ? "active" : ""}`} onClick={() => setTab("mine")}>
          My claims
        </button>
      </div>

      {loading ? (
        <div className="spinner">Loading…</div>
      ) : claims.length === 0 ? (
        <Empty
          title={tab === "received" ? "No claims received" : "No claims yet"}
          text={
            tab === "received"
              ? "When someone claims one of your found items, it will appear here."
              : "Claims you submit on found items will show up here."
          }
        />
      ) : (
        <div className="grid" style={{ gap: 14 }}>
          {claims.map((c) => (
            <div key={c._id} className="card claim-item">
              <div className="claim-head">
                <div>
                  {c.item && (
                    <Link to={`/items/${c.item._id}`} style={{ fontWeight: 700, color: "#2f5bea" }}>
                      {c.item.title}
                    </Link>
                  )}
                  <div className="item-meta">
                    {tab === "received"
                      ? `From ${c.claimant?.name} (${c.claimant?.email})`
                      : `Item owner: ${c.item?.owner?.name || "—"}`}
                    {c.item && ` · Item status: ${c.item.status}`}
                  </div>
                </div>
                <span className={`pill ${c.status.toLowerCase()}`}>{c.status}</span>
              </div>
              <p style={{ margin: 0 }}>{c.message}</p>
              <p style={{ margin: 0, fontSize: ".9rem", color: "#667085" }}>
                Identifying details: {c.identifyingDetails}
              </p>
              {c.responseNote && (
                <p style={{ margin: 0, fontSize: ".9rem", color: "#667085" }}>Note: {c.responseNote}</p>
              )}
              {tab === "received" && c.status === "Pending" && (
                <div style={{ display: "flex", gap: 8 }}>
                  <button className="btn sm" onClick={() => respond(c._id, "Approved")}>
                    Approve
                  </button>
                  <button className="btn secondary sm" onClick={() => respond(c._id, "Rejected")}>
                    Reject
                  </button>
                </div>
              )}
              {tab === "received" && c.status === "Approved" && c.item?.status !== "Returned" && (
                <div>
                  <button className="btn sm" onClick={() => markReturned(c._id)}>
                    Mark as returned
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
