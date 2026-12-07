import Item from "../models/Item.js";
import Notification from "../models/Notification.js";

const WEIGHTS = {
  category: 30,
  brand: 12,
  color: 12,
  location: 16,
  date: 14,
  description: 16,
};

const DATE_WINDOW_DAYS = 7;

function normalize(text = "") {
  return String(text).toLowerCase().trim();
}

function tokenSet(text = "") {
  return new Set(
    normalize(text)
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((t) => t.length > 2)
  );
}

function jaccard(a, b) {
  if (!a.size || !b.size) return 0;
  let inter = 0;
  for (const t of a) if (b.has(t)) inter++;
  return inter / (a.size + b.size - inter);
}

function overlap(a, b) {
  if (!a.size || !b.size) return 0;
  let inter = 0;
  for (const t of a) if (b.has(t)) inter++;
  return inter / Math.min(a.size, b.size);
}

function similarity(a = "", b = "") {
  const na = normalize(a);
  const nb = normalize(b);
  if (!na || !nb) return 0;
  if (na === nb) return 1;
  if (na.includes(nb) || nb.includes(na)) return 0.85;
  const ta = tokenSet(a);
  const tb = tokenSet(b);
  return Math.max(jaccard(ta, tb), overlap(ta, tb) * 0.9);
}

function dateScore(d1, d2) {
  if (!d1 || !d2) return 0;
  const diff = Math.abs(new Date(d1) - new Date(d2)) / (1000 * 60 * 60 * 24);
  if (diff <= 1) return 1;
  if (diff <= 3) return 0.75;
  if (diff <= DATE_WINDOW_DAYS) return 0.5;
  if (diff <= 14) return 0.25;
  return 0;
}

/**
 * Compute a 0-100 compatibility score between a lost item and a found item.
 * Fields empty on both sides are excluded and weights are renormalized.
 */
export function scoreMatch(lost, found) {
  const fields = [];

  fields.push({ key: "category", weight: WEIGHTS.category, s: similarity(lost.category, found.category) });

  if (normalize(lost.brand) || normalize(found.brand)) {
    fields.push({ key: "brand", weight: WEIGHTS.brand, s: similarity(lost.brand, found.brand) });
  }
  if (normalize(lost.color) || normalize(found.color)) {
    fields.push({ key: "color", weight: WEIGHTS.color, s: similarity(lost.color, found.color) });
  }

  fields.push({ key: "location", weight: WEIGHTS.location, s: similarity(lost.location, found.location) });
  fields.push({ key: "date", weight: WEIGHTS.date, s: dateScore(lost.dateLostFound, found.dateLostFound) });
  fields.push({
    key: "description",
    weight: WEIGHTS.description,
    s: Math.max(
      similarity(lost.description, found.description),
      similarity(lost.title, found.title),
      similarity(`${lost.title} ${lost.description}`, `${found.title} ${found.description}`)
    ),
  });

  const totalWeight = fields.reduce((a, f) => a + f.weight, 0);
  const earned = fields.reduce((a, f) => a + f.s * f.weight, 0);
  const score = totalWeight ? Math.round((earned / totalWeight) * 100) : 0;

  const parts = {};
  for (const f of fields) parts[f.key] = Math.round(f.s * f.weight * 10) / 10;

  return { score: Math.min(100, score), parts };
}

/**
 * Find potential matches for a newly created item and notify owners
 * when the score meets the threshold.
 */
export async function findAndNotifyMatches(item, threshold) {
  const oppositeType = item.type === "lost" ? "found" : "lost";
  const candidates = await Item.find({
    _id: { $ne: item._id },
    type: oppositeType,
    status: { $in: ["Lost", "Found"] },
    owner: { $ne: item.owner },
  }).populate("owner", "name email");

  const matches = [];
  for (const cand of candidates) {
    const [lost, found] = item.type === "lost" ? [item, cand] : [cand, item];
    const { score } = scoreMatch(lost, found);
    if (score >= threshold) matches.push({ item: cand, score });
  }

  matches.sort((a, b) => b.score - a.score);

  for (const m of matches.slice(0, 5)) {
    await Notification.create({
      user: m.item.owner?._id || m.item.owner,
      type: "potential_match",
      title: "Potential match found",
      body: `A ${item.type} report "${item.title}" matches your "${m.item.title}" with ${m.score}% compatibility.`,
      item: m.item._id,
      relatedItem: item._id,
    });

    await Item.updateOne(
      { _id: m.item._id, status: { $in: ["Lost", "Found"] } },
      { status: "Potential Match", matchedWith: item._id, matchScore: m.score }
    );
    await Item.updateOne(
      { _id: item._id, status: { $in: ["Lost", "Found"] } },
      { status: "Potential Match", matchedWith: m.item._id, matchScore: m.score }
    );
  }

  return matches;
}
