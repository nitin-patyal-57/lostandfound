import { Router } from "express";
import Item from "../models/Item.js";
import Claim from "../models/Claim.js";
import Notification from "../models/Notification.js";
import { requireAuth } from "../middleware/auth.js";
import { findAndNotifyMatches } from "../services/matching.js";

const router = Router();
const threshold = () => Number(process.env.MATCH_THRESHOLD || 90);

router.use(requireAuth);

// GET /api/items?type=&status=&category=&location=&q=&page=
router.get("/", async (req, res) => {
  try {
    const { type, status, category, location, q, mine, page = 1, limit = 12 } = req.query;
    const filter = {};

    if (type) filter.type = type;
    if (status) filter.status = status;
    if (category) filter.category = category;
    if (location) filter.location = new RegExp(location, "i");
    if (mine === "true") filter.owner = req.user._id;
    if (q) filter.$or = [{ title: new RegExp(q, "i") }, { description: new RegExp(q, "i") }, { brand: new RegExp(q, "i") }, { color: new RegExp(q, "i") }];

    const skip = (Number(page) - 1) * Number(limit);
    const [items, total] = await Promise.all([
      Item.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit))
        .populate("owner", "name"),
      Item.countDocuments(filter),
    ]);

    res.json({ items, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/items/stats
router.get("/stats", async (req, res) => {
  try {
    const [lost, found, potential, claimed, returned] = await Promise.all([
      Item.countDocuments({ type: "lost", status: { $in: ["Lost", "Potential Match"] } }),
      Item.countDocuments({ type: "found", status: { $in: ["Found", "Potential Match"] } }),
      Item.countDocuments({ status: "Potential Match" }),
      Item.countDocuments({ status: "Claimed" }),
      Item.countDocuments({ status: { $in: ["Returned", "Resolved"] } }),
    ]);
    res.json({ lost, found, potential, claimed, returned });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/items/:id
router.get("/:id", async (req, res) => {
  try {
    const item = await Item.findById(req.params.id).populate("owner", "name email rollNo");
    if (!item) return res.status(404).json({ message: "Item not found" });

    const claims = await Claim.find({ item: item._id })
      .populate("claimant", "name email rollNo")
      .sort({ createdAt: -1 });

    let counterpart = null;
    if (item.matchedWith) {
      counterpart = await Item.findById(item.matchedWith).populate("owner", "name");
    }

    res.json({ item, claims, counterpart });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/items
router.post("/", async (req, res) => {
  try {
    const { type, title, category, description, brand, color, location, dateLostFound, imageUrl } = req.body;
    if (!["lost", "found"].includes(type)) return res.status(400).json({ message: "Type must be lost or found" });
    if (!title || !category || !description || !location || !dateLostFound) {
      return res.status(400).json({ message: "title, category, description, location and dateLostFound are required" });
    }

    const item = await Item.create({
      type,
      title,
      category,
      description,
      brand,
      color,
      location,
      dateLostFound,
      imageUrl,
      status: type === "lost" ? "Lost" : "Found",
      owner: req.user._id,
    });

    const matches = await findAndNotifyMatches(item, threshold());
    const fresh = await Item.findById(item._id);

    res.status(201).json({ item: fresh, matchCount: matches.length });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PATCH /api/items/:id
router.patch("/:id", async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Item not found" });

    const isOwner = item.owner.toString() === req.user._id.toString();
    const isAdmin = req.user.role === "admin";
    if (!isOwner && !isAdmin) return res.status(403).json({ message: "Not allowed" });

    const allowed = ["title", "description", "brand", "color", "location", "imageUrl", "status"];
    for (const key of allowed) {
      if (req.body[key] !== undefined) item[key] = req.body[key];
    }
    await item.save();
    res.json({ item });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE /api/items/:id
router.delete("/:id", async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Item not found" });

    const isOwner = item.owner.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== "admin") {
      return res.status(403).json({ message: "Not allowed" });
    }

    await Promise.all([
      Item.deleteOne({ _id: item._id }),
      Claim.deleteMany({ item: item._id }),
      Notification.deleteMany({ $or: [{ item: item._id }, { relatedItem: item._id }] }),
    ]);
    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
