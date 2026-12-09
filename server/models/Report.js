const mongoose = require("mongoose");

const reportSchema = new mongoose.Schema({
  reporter: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  subjectType: { type: String, enum: ["User", "Item", "BorrowRequest"], required: true },
  subjectId: { type: mongoose.Schema.Types.ObjectId, refPath: "subjectType", required: true },
  category: {
    type: String,
    enum: ["inappropriate_listing", "suspicious_user", "borrowing_issue", "item_not_returned", "damaged_item", "harassment", "other"],
    required: true
  },
  description: { type: String, required: true, trim: true, minlength: 10, maxlength: 2000 },
  status: { type: String, enum: ["pending", "under_review", "resolved", "dismissed", "referred_to_osa"], default: "pending" },
  referral: {
    referred: { type: Boolean, default: false },
    referredAt: { type: Date, default: null },
    referredBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    notes: { type: String, default: "", maxlength: 1000 }
  }
}, { timestamps: true });

reportSchema.index({ createdAt: -1, status: 1 });
module.exports = mongoose.model("Report", reportSchema);
