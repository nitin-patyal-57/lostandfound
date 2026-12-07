import { Router } from "express";
import Claim from "../models/Claim.js";
import Item from "../models/Item.js";
import Notification from "../models/Notification.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
router.use(requireAuth);

// POST /api/claims
router.post("/", async (req, res) => {
  try {
    const { item: itemId, message, identifyingDetails } = req.body;
    if (!itemId || !message || !identifyingDetails) {
      return res.status(400).json({ message: "item, message and identifyingDetails are required" });
    }

    const item = await Item.findById(itemId).populate("owner", "name");
    if (!item) return res.status(404).json({ message: "Item not found" });
    if (item.type !== "found") return res.status(400).json({ message: "You can only claim found items" });
    if (item.owner._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: "You cannot claim your own found item" });
    }

    const existing = await Claim.findOne({ item: item._id, claimant: req.user._id, status: "Pending" });
    if (existing) return res.status(409).json({ message: "You already have a pending claim on this item" });

    const claim = await Claim.create({ item: item._id, claimant: req.user._id, message, identifyingDetails });

    await Notification.create({
      user: item.owner._id,
      type: "claim_received",
      title: "New claim request",
      body: `${req.user.name} has requested to claim "${item.title}".`,
      item: item._id,
    });

    res.status(201).json({ claim });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// GET /api/claims/received
router.get("/received", async (req, res) => {
  try {
    const claims = await Claim.find({ item: { $in: await Item.find({ owner: req.user._id }).distinct("_id") } })
      .populate("item")
      .populate("claimant", "name email rollNo")
      .sort({ createdAt: -1 });
    res.json({ claims });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/claims/mine
router.get("/mine", async (req, res) => {
  try {
    const claims = await Claim.find({ claimant: req.user._id })
      .populate("item")
      .populate("claimant", "name email rollNo")
      .sort({ createdAt: -1 });
    res.json({ claims });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/claims/:id  (approve / reject — only item owner)
router.patch("/:id", async (req, res) => {
  try {
    const { status, responseNote } = req.body;
    if (!["Approved", "Rejected"].includes(status)) {
      return res.status(400).json({ message: "status must be Approved or Rejected" });
    }

    const claim = await Claim.findById(req.params.id).populate("item");
    if (!claim) return res.status(404).json({ message: "Claim not found" });
    if (claim.item.owner.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ message: "Only the item owner can respond to claims" });
    }
    if (claim.status !== "Pending") return res.status(400).json({ message: "Claim already handled" });

    claim.status = status;
    claim.responseNote = responseNote;
    await claim.save();

    if (status === "Approved") {
      claim.item.status = "Claimed";
      await claim.item.save();
      await Claim.updateMany(
        { item: claim.item._id, _id: { $ne: claim._id }, status: "Pending" },
        { status: "Rejected", responseNote: "Another claim was approved" }
      );
    }

    await Notification.create({
      user: claim.claimant,
      type: "claim_updated",
      title: `Claim ${status.toLowerCase()}`,
      body: `Your claim on "${claim.item.title}" was ${status.toLowerCase()}.${responseNote ? ` Note: ${responseNote}` : ""}`,
      item: claim.item._id,
    });

    res.json({ claim });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// POST /api/claims/:id/return  (mark item Returned after handover)
router.post("/:id/return", async (req, res) => {
  try {
    const claim = await Claim.findById(req.params.id).populate("item");
    if (!claim) return res.status(404).json({ message: "Claim not found" });
    if (claim.status !== "Approved") return res.status(400).json({ message: "Claim must be approved first" });
    if (claim.item.owner.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ message: "Only the item owner can mark as returned" });
    }

    claim.item.status = "Returned";
    await claim.item.save();

    await Notification.create({
      user: claim.claimant,
      type: "system",
      title: "Item returned",
      body: `"${claim.item.title}" has been marked as returned. Thanks for using CampusFind!`,
      item: claim.item._id,
    });

    res.json({ claim });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

export default router;
