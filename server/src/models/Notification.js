import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: {
      type: String,
      enum: ["potential_match", "claim_received", "claim_updated", "system"],
      default: "system",
    },
    title: { type: String, required: true },
    body: { type: String, required: true },
    item: { type: mongoose.Schema.Types.ObjectId, ref: "Item" },
    relatedItem: { type: mongoose.Schema.Types.ObjectId, ref: "Item" },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model("Notification", notificationSchema);
