const mongoose = require("mongoose");

const borrowRequestSchema = new mongoose.Schema({
  borrower: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  item: { type: mongoose.Schema.Types.ObjectId, ref: "Item", required: true, index: true },
  borrowDate: { type: Date, required: true },
  returnDate: { type: Date, required: true },
  status: {
    type: String,
    enum: ["PENDING", "APPROVED", "REJECTED", "CANCELLED", "RETURN_REQUESTED", "RETURNED"],
    default: "PENDING"
  }
}, { timestamps: true });

borrowRequestSchema.index({ borrower: 1, item: 1, status: 1 });
module.exports = mongoose.model("BorrowRequest", borrowRequestSchema);
