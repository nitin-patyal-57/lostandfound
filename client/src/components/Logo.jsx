export function Logo({ size = 36, light = false }) {
  return (
    <span className="brand" style={{ "--logo-size": `${size}px` }}>
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden>
        <rect width="64" height="64" rx="16" fill="#2f5bea" />
        <circle cx="28" cy="28" r="12" stroke="#fff" strokeWidth="5" />
        <path d="M37 37l12 12" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
        <path d="M22 28h12M28 22v12" stroke="#9db4ff" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <span className="brand-text" style={{ color: light ? "#fff" : undefined }}>
        Campus<span>Find</span>
      </span>
    </span>
  );
}

const CATEGORY_ART = {
  "ID Card": "/art/id-card.svg",
  Wallet: "/art/wallet.svg",
  Book: "/art/book.svg",
  Earphones: "/art/earphones.svg",
  Charger: "/art/charger.svg",
  Keys: "/art/keys.svg",
  Bag: "/art/bag.svg",
  "USB Drive": "/art/usb.svg",
  Laptop: "/art/laptop.svg",
  Phone: "/art/phone.svg",
  "Water Bottle": "/art/bottle.svg",
  Other: "/art/other.svg",
};

export function categoryArt(category) {
  return CATEGORY_ART[category] || CATEGORY_ART.Other;
}

export function ItemImage({ item, className = "" }) {
  const src = item?.imageUrl || categoryArt(item?.category);
  return (
    <div className={`item-thumb ${className}`}>
      <img src={src} alt={item?.title || "item"} loading="lazy" />
    </div>
  );
}
