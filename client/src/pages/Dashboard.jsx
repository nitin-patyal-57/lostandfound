import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../auth";
import { ItemCard, Empty } from "./ItemCard";

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [mine, setMine] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api("/items/stats"),
      api("/items?limit=6"),
      api("/items?mine=true&limit=6"),
    ])
      .then(([s, r, m]) => {
        setStats(s);
        setRecent(r.items);
        setMine(m.items);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="spinner">Loading dashboard…</div>;

  return (
    <div>
      <section className="hero-banner">
        <div className="hero-copy">
          <span className="hero-tag">Campus Lost &amp; Found</span>
          <h1>Welcome back, {user.name.split(" ")[0]}</h1>
          <p>
            Report an item, search the board, and let AI matching surface potential
            returns — all in one place.
          </p>
          <div className="hero-actions">
            <Link to="/report" className="btn">+ Report item</Link>
            <Link to="/search" className="btn secondary">Search reports</Link>
          </div>
        </div>
        <img className="hero-img" src="/art/hero.svg" alt="" />
      </section>

      <div className="stats">
        <div className="stat lost">
          <div className="num">{stats?.lost ?? 0}</div>
          <div className="lbl">Lost reports</div>
        </div>
        <div className="stat found">
          <div className="num">{stats?.found ?? 0}</div>
          <div className="lbl">Found reports</div>
        </div>
        <div className="stat match">
          <div className="num">{stats?.potential ?? 0}</div>
          <div className="lbl">Potential matches</div>
        </div>
        <div className="stat">
          <div className="num">{stats?.claimed ?? 0}</div>
          <div className="lbl">Claimed</div>
        </div>
        <div className="stat">
          <div className="num">{stats?.returned ?? 0}</div>
          <div className="lbl">Returned</div>
        </div>
      </div>

      <div className="section-head">
        <h2>Recent reports</h2>
        <Link to="/search" className="btn ghost sm">View all →</Link>
      </div>
      {recent.length === 0 ? (
        <Empty
          title="No reports yet"
          text="Be the first to report a lost or found item on campus."
          action={<Link to="/report" className="btn sm">Report an item</Link>}
        />
      ) : (
        <div className="grid cols-3">
          {recent.map((i) => (
            <ItemCard key={i._id} item={i} />
          ))}
        </div>
      )}

      <div className="section-head">
        <h2>My reports</h2>
        <Link to="/report" className="btn sm">+ Report item</Link>
      </div>
      {mine.length === 0 ? (
        <Empty
          title="Your board is empty"
          text="Items you report will show up here with live status updates."
          action={<Link to="/report" className="btn sm">Create first report</Link>}
        />
      ) : (
        <div className="grid cols-3">
          {mine.map((i) => (
            <ItemCard key={i._id} item={i} />
          ))}
        </div>
      )}
    </div>
  );
}
