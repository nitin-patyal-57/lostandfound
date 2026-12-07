import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../auth";
import { categoryArt } from "../components/Logo";

export default function ItemDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [claimForm, setClaimForm] = useState({ message: "", identifyingDetails: "" });
  const [claimErr, setClaimErr] = useState("");
  const [busy, setBusy] = useState(false);

  const load = () =>
    api(`/items/${id}`)
      .then(setData)
      .catch((e) => setError(e.message));

  useEffect(() => {
    load();
  }, [id]);

  if (error) return <div className="empty">{error}</div>;
  if (!data) return <div className="spinner">Loading…</div>;

  const { item, claims, counterpart } = data;
  const isOwner = item.owner?._id === user.id || item.owner === user.id;
  const statusCls = (item.status || "").toLowerCase().replace(/\s+/g, "-");
  const myClaim = claims.find((c) => c.claimant?._id === user.id);

  const submitClaim = async (e) => {
    e.preventDefault();
    setClaimErr("");
    setBusy(true);
    try {
      await api("/claims", { method: "POST", body: { item: item._id, ...claimForm } });
      setClaimForm({ message: "", identifyingDetails: "" });
      await load();
    } catch (err) {
      setClaimErr(err.message);
    } finally {
      setBusy(false);
    }
  };

  const respondClaim = async (claimId, status) => {
    const responseNote = status === "Rejected" ? prompt("Reason (optional):") || "" : "";
    try {
      await api(`/claims/${claimId}`, { method: "PATCH", body: { status, responseNote } });
      await load();
    } catch (err) {
      alert(err.message);
    }
  };

  const markReturned = async (claimId) => {
    try {
      await api(`/claims/${claimId}/return`, { method: "POST" });
      await load();
    } catch (err) {
      alert(err.message);
    }
  };

  const deleteItem = async () => {
    if (!confirm("Delete this report permanently?")) return;
    try {
      await api(`/items/${item._id}`, { method: "DELETE" });
      navigate("/search");
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div>
      <div className="section-head" style={{ marginTop: 24 }}>
        <h2 style={{ fontSize: "1.4rem" }}>{item.title}</h2>
        <div style={{ display: "flex", gap: 8 }}>
          <span className={`pill ${item.type === "lost" ? "lost" : "found"}`}>{item.type}</span>
          <span className={`pill ${statusCls}`}>{item.status}</span>
        </div>
      </div>

      <div className="card detail-hero">
        <div className="detail-img">
          <img src={item.imageUrl || categoryArt(item.category)} alt={item.title} />
        </div>
        <div className="detail-info">
          <dl className="kv">
            <dt>Category</dt>
            <dd>{item.category}</dd>
            <dt>Location</dt>
            <dd>{item.location}</dd>
            <dt>Date {item.type === "lost" ? "lost" : "found"}</dt>
            <dd>{new Date(item.dateLostFound).toLocaleDateString()}</dd>
            <dt>Brand</dt>
            <dd>{item.brand || "—"}</dd>
            <dt>Colour</dt>
            <dd>{item.color || "—"}</dd>
            <dt>Reported by</dt>
            <dd>{item.owner?.name || "Unknown"}</dd>
            <dt>Description</dt>
            <dd style={{ fontWeight: 400 }}>{item.description}</dd>
          </dl>

          {item.matchScore > 0 && (
            <div style={{ marginTop: 8 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: ".86rem", marginBottom: 4 }}>
                <span>AI match score</span>
                <strong>{item.matchScore}%</strong>
              </div>
              <div className="score-bar">
                <div style={{ width: `${item.matchScore}%` }} />
              </div>
            </div>
          )}

          {isOwner && (
            <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
              <button className="btn danger sm" onClick={deleteItem}>
                Delete report
              </button>
            </div>
          )}
        </div>
      </div>

      {counterpart && (
        <div className="card" style={{ marginTop: 16 }}>
          <h3 style={{ marginTop: 0 }}>Potential match ({item.matchScore}%)</h3>
          <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
            <div>
              <strong>{counterpart.title}</strong>
              <div className="item-meta">
                {counterpart.category} · {counterpart.location} ·{" "}
                {new Date(counterpart.dateLostFound).toLocaleDateString()}
              </div>
            </div>
            <Link className="btn secondary sm" to={`/items/${counterpart._id}`}>
              View match →
            </Link>
          </div>
        </div>
      )}

      {/* Claim form — for found items not owned by me */}
      {item.type === "found" && !isOwner && !myClaim && (
        <div className="card" style={{ marginTop: 16 }}>
          <h3 style={{ marginTop: 0 }}>Claim this item</h3>
          <form className="form" onSubmit={submitClaim}>
            {claimErr && <div className="form-error">{claimErr}</div>}
            <div className="field">
              <label>Message to the finder *</label>
              <textarea
                required
                rows={3}
                value={claimForm.message}
                onChange={(e) => setClaimForm({ ...claimForm, message: e.target.value })}
                placeholder="Explain why you believe this is your item"
              />
            </div>
            <div className="field">
              <label>Identifying details * (only shared with the finder)</label>
              <textarea
                required
                rows={3}
                value={claimForm.identifyingDetails}
                onChange={(e) =>
                  setClaimForm({ ...claimForm, identifyingDetails: e.target.value })
                }
                placeholder="e.g. scratches, stickers, contents, case design…"
              />
            </div>
            <button className="btn" disabled={busy}>
              {busy ? "Submitting…" : "Submit claim request"}
            </button>
          </form>
        </div>
      )}

      {myClaim && (
        <div className="card" style={{ marginTop: 16 }}>
          <h3 style={{ marginTop: 0 }}>Your claim</h3>
          <div className="claim-item">
            <div className="claim-head">
              <strong>Status: {myClaim.status}</strong>
              <span className={`pill ${myClaim.status.toLowerCase()}`}>{myClaim.status}</span>
            </div>
            <p style={{ margin: 0 }}>{myClaim.message}</p>
            {myClaim.responseNote && (
              <p style={{ margin: 0, color: "#667085", fontSize: ".9rem" }}>
                Finder's note: {myClaim.responseNote}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Claims received — owner only */}
      {isOwner && claims.length > 0 && (
        <div className="card" style={{ marginTop: 16 }}>
          <h3 style={{ marginTop: 0 }}>Claims received ({claims.length})</h3>
          <div className="grid" style={{ gap: 12 }}>
            {claims.map((c) => (
              <div key={c._id} className="claim-item">
                <div className="claim-head">
                  <div>
                    <strong>{c.claimant?.name}</strong>{" "}
                    <span className="item-meta">
                      {c.claimant?.email} {c.claimant?.rollNo && `· ${c.claimant.rollNo}`}
                    </span>
                  </div>
                  <span className={`pill ${c.status.toLowerCase()}`}>{c.status}</span>
                </div>
                <p style={{ margin: 0 }}>{c.message}</p>
                <p style={{ margin: 0, fontSize: ".9rem", color: "#667085" }}>
                  Identifying details: {c.identifyingDetails}
                </p>
                {c.status === "Pending" && (
                  <div style={{ display: "flex", gap: 8 }}>
                    <button className="btn sm" onClick={() => respondClaim(c._id, "Approved")}>
                      Approve
                    </button>
                    <button className="btn secondary sm" onClick={() => respondClaim(c._id, "Rejected")}>
                      Reject
                    </button>
                  </div>
                )}
                {c.status === "Approved" && item.status !== "Returned" && (
                  <div>
                    <button className="btn sm" onClick={() => markReturned(c._id)}>
                      Mark as returned
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
