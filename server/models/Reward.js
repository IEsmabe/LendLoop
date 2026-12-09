const mongoose = require("mongoose");

const rewardSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  event: { type: String, required: true, enum: ["ITEM_LISTED", "BORROW_COMPLETED", "LEND_COMPLETED"] },
  points: { type: Number, required: true, min: 1 },
  description: { type: String, required: true, trim: true },
  reference: { type: mongoose.Schema.Types.ObjectId, required: true }
}, { timestamps: true });

rewardSchema.index({ student: 1, event: 1, reference: 1 }, { unique: true });
rewardSchema.index({ student: 1, createdAt: -1 });

module.exports = mongoose.model("Reward", rewardSchema);
