import { Link } from "react-router-dom";
import { ItemImage } from "../components/Logo";

export function ItemCard({ item }) {
  const status = (item.status || "").toLowerCase().replace(/\s+/g, "-");
  return (
    <Link to={`/items/${item._id}`} className="card item-card">
      <ItemImage item={item} />
      <div className="item-body">
        <div className="item-title">{item.title}</div>
        <div className="item-meta">
          {item.category} · {item.location}
        </div>
        <div className="item-meta">
          {new Date(item.dateLostFound).toLocaleDateString()} · by {item.owner?.name || "Unknown"}
        </div>
        <div className="item-foot">
          <span className={`pill ${item.type === "lost" ? "lost" : "found"}`}>
            {item.type}
          </span>
          <span className={`pill ${status}`}>{item.status}</span>
        </div>
      </div>
    </Link>
  );
}

export function Empty({ title = "Nothing here yet", text, action }) {
  return (
    <div className="empty card">
      <img src="/art/empty.svg" alt="" className="empty-art" />
      <h3>{title}</h3>
      <p>{text}</p>
      {action}
    </div>
  );
}
