const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema({
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  actor: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  type: { type: String, required: true, enum: ["BORROW_REQUEST", "REQUEST_APPROVED", "REQUEST_REJECTED", "LOAN_UPDATE"] },
  title: { type: String, required: true, trim: true, maxlength: 100 },
  message: { type: String, required: true, trim: true, maxlength: 500 },
  relatedEntity: {
    entityType: { type: String, enum: ["ITEM", "BORROW_REQUEST", "LOAN"], default: null },
    entityId: { type: mongoose.Schema.Types.ObjectId, default: null }
  },
  isRead: { type: Boolean, default: false },
  readAt: { type: Date, default: null }
}, { timestamps: true });

notificationSchema.index({ recipient: 1, createdAt: -1 });
notificationSchema.index({ recipient: 1, isRead: 1 });

module.exports = mongoose.model("Notification", notificationSchema);
