import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, uploadImage } from "../api";

const CATEGORIES = [
  "ID Card",
  "Wallet",
  "Book",
  "Earphones",
  "Charger",
  "Keys",
  "Bag",
  "USB Drive",
  "Laptop",
  "Phone",
  "Water Bottle",
  "Other",
];

export default function Report() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    type: "lost",
    title: "",
    category: "ID Card",
    description: "",
    brand: "",
    color: "",
    location: "",
    dateLostFound: new Date().toISOString().slice(0, 10),
  });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const onFile = (e) => {
    const f = e.target.files?.[0];
    setFile(f || null);
    if (f) {
      const r = new FileReader();
      r.onload = () => setPreview(r.result);
      r.readAsDataURL(f);
    } else {
      setPreview("");
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      let imageUrl;
      if (file) imageUrl = await uploadImage(file);

      const d = await api("/items", {
        method: "POST",
        body: { ...form, imageUrl },
      });

      if (d.matchCount > 0) {
        alert(`Report submitted! ${d.matchCount} potential match(es) found — check your notifications.`);
      }
      navigate(`/items/${d.item._id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <div className="page-hero">
        <div>
          <h1 className="page-title">Report an item</h1>
          <p className="page-sub">
            Provide as much detail as possible — our matching engine uses it to find potential matches.
          </p>
        </div>
        <img src="/art/empty.svg" alt="" className="page-hero-art" />
      </div>

      <div className="card report-card">
        <form className="form" onSubmit={submit}>
          {error && <div className="form-error">{error}</div>}

          <div className="tabs">
            <button
              type="button"
              className={`tab ${form.type === "lost" ? "active" : ""}`}
              onClick={() => setForm({ ...form, type: "lost" })}
            >
              📕 I lost something
            </button>
            <button
              type="button"
              className={`tab ${form.type === "found" ? "active" : ""}`}
              onClick={() => setForm({ ...form, type: "found" })}
            >
              📗 I found something
            </button>
          </div>

          <div className="field">
            <label>Title *</label>
            <input
              required
              value={form.title}
              onChange={set("title")}
              placeholder="e.g. Black wireless earphones"
            />
          </div>

          <div className="row">
            <div className="field">
              <label>Category *</label>
              <select value={form.category} onChange={set("category")}>
                {CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Date {form.type === "lost" ? "lost" : "found"} *</label>
              <input type="date" required value={form.dateLostFound} onChange={set("dateLostFound")} />
            </div>
          </div>

          <div className="field">
            <label>Location *</label>
            <input
              required
              value={form.location}
              onChange={set("location")}
              placeholder="e.g. Library, Block C, 2nd floor"
            />
          </div>

          <div className="row">
            <div className="field">
              <label>Brand</label>
              <input value={form.brand} onChange={set("brand")} placeholder="e.g. boAt, Samsung" />
            </div>
            <div className="field">
              <label>Colour</label>
              <input value={form.color} onChange={set("color")} placeholder="e.g. Black, Navy blue" />
            </div>
          </div>

          <div className="field">
            <label>Description *</label>
            <textarea
              required
              rows={4}
              value={form.description}
              onChange={set("description")}
              placeholder="Describe distinctive features — scratches, stickers, contents, etc."
            />
          </div>

          <div className="field">
            <label>Photo (optional)</label>
            <input type="file" accept="image/*" onChange={onFile} />
            {preview && (
              <img
                src={preview}
                alt="preview"
                style={{ marginTop: 8, maxHeight: 160, borderRadius: 10, objectFit: "cover" }}
              />
            )}
          </div>

          <button className="btn" disabled={busy}>
            {busy ? "Submitting…" : form.type === "lost" ? "Submit lost report" : "Submit found report"}
          </button>
        </form>
      </div>
    </div>
  );
}
