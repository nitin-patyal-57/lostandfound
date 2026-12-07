import { useEffect, useState } from "react";
import { api } from "../api";
import { ItemCard, Empty } from "./ItemCard";

const CATEGORIES = [
  "",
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

export default function Search() {
  const [filters, setFilters] = useState({ q: "", type: "", category: "", location: "", status: "" });
  const [data, setData] = useState({ items: [], total: 0, pages: 1 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => v && params.set(k, v));
    params.set("page", page);
    params.set("limit", 12);

    api(`/items?${params}`)
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [filters, page]);

  const set = (k) => (e) => {
    setPage(1);
    setFilters({ ...filters, [k]: e.target.value });
  };

  return (
    <div>
      <div className="page-hero">
        <div>
          <h1 className="page-title">Search reports</h1>
          <p className="page-sub">Filter lost and found reports by category, location, status or keywords.</p>
        </div>
        <img src="/art/empty.svg" alt="" className="page-hero-art" />
      </div>

      <div className="filters">
        <input placeholder="Search title, description, brand, colour…" value={filters.q} onChange={set("q")} />
        <select value={filters.type} onChange={set("type")}>
          <option value="">All types</option>
          <option value="lost">Lost</option>
          <option value="found">Found</option>
        </select>
        <select value={filters.category} onChange={set("category")}>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c || "All categories"}
            </option>
          ))}
        </select>
        <input placeholder="Location" value={filters.location} onChange={set("location")} />
        <select value={filters.status} onChange={set("status")}>
          <option value="">All statuses</option>
          <option>Lost</option>
          <option>Found</option>
          <option>Potential Match</option>
          <option>Claimed</option>
          <option>Returned</option>
        </select>
      </div>

      {loading ? (
        <div className="spinner">Searching…</div>
      ) : data.items.length === 0 ? (
        <Empty title="No matching reports" text="Try different keywords or clear some filters." />
      ) : (
        <>
          <div className="grid cols-3">
            {data.items.map((i) => (
              <ItemCard key={i._id} item={i} />
            ))}
          </div>
          {data.pages > 1 && (
            <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 20 }}>
              <button className="btn secondary sm" disabled={page === 1} onClick={() => setPage(page - 1)}>
                ← Prev
              </button>
              <span style={{ alignSelf: "center", color: "#667085", fontSize: ".9rem" }}>
                Page {page} of {data.pages}
              </span>
              <button
                className="btn secondary sm"
                disabled={page >= data.pages}
                onClick={() => setPage(page + 1)}
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
