const mongoose = require("mongoose");

const borrowRequestSchema = new mongoose.Schema(
  {
    borrower: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    item: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Item",
      required: true,
      index: true
    },

    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    startDate: {
      type: Date,
      required: true
    },

    endDate: {
      type: Date,
      required: true
    },

    message: {
      type: String,
      trim: true,
      maxlength: 500,
      default: ""
    },

    status: {
      type: String,
      enum: [
        "PENDING",
        "APPROVED",
        "REJECTED",
        "CANCELLED"
      ],
      default: "PENDING",
      index: true
    }
  },
  {
    timestamps: true
  }
);

borrowRequestSchema.index({
  borrower: 1,
  createdAt: -1
});

borrowRequestSchema.index({
  owner: 1,
  status: 1
});

module.exports = mongoose.model(
  "BorrowRequest",
  borrowRequestSchema
);