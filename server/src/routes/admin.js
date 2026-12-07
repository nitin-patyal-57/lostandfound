import { Router } from "express";
import User from "../models/User.js";
import Item from "../models/Item.js";
import Claim from "../models/Claim.js";
import { requireAuth, requireAdmin } from "../middleware/auth.js";

const router = Router();
router.use(requireAuth, requireAdmin);

router.get("/users", async (_req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 }).select("-password");
    res.json({ users });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.patch("/users/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    if (req.body.role && ["student", "admin"].includes(req.body.role)) user.role = req.body.role;
    if (req.body.banned !== undefined) user.banned = !!req.body.banned;
    await user.save();
    res.json({ user });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete("/users/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: "Cannot delete yourself" });
    }
    await Promise.all([
      User.deleteOne({ _id: user._id }),
      Item.deleteMany({ owner: user._id }),
      Claim.deleteMany({ claimant: user._id }),
    ]);
    res.json({ message: "User deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/items", async (_req, res) => {
  try {
    const items = await Item.find().sort({ createdAt: -1 }).populate("owner", "name email");
    res.json({ items });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete("/items/:id", async (req, res) => {
  try {
    await Item.deleteOne({ _id: req.params.id });
    res.json({ message: "Item deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
