import mongoose from "mongoose";

export const ITEM_STATUSES = ["Lost", "Found", "Potential Match", "Claimed", "Returned", "Resolved"];

const itemSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ["lost", "found"], required: true },
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: [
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
      ],
    },
    description: { type: String, required: true, trim: true },
    brand: { type: String, trim: true },
    color: { type: String, trim: true },
    location: { type: String, required: true, trim: true },
    dateLostFound: { type: Date, required: true },
    imageUrl: { type: String },
    status: { type: String, enum: ITEM_STATUSES, default: "Lost" },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    matchedWith: { type: mongoose.Schema.Types.ObjectId, ref: "Item" },
    matchScore: { type: Number, default: 0 },
  },
  { timestamps: true }
);

itemSchema.index({ type: 1, status: 1 });
itemSchema.index({ category: 1 });
itemSchema.index({ title: "text", description: "text", location: "text", brand: "text", color: "text" });

export default mongoose.model("Item", itemSchema);
