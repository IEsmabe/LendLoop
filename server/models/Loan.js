const mongoose = require("mongoose");

const loanSchema = new mongoose.Schema(
  {
    borrowRequest: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "BorrowRequest",
      required: true,
      unique: true
    },

    borrower: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    item: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Item",
      required: true
    },

    startDate: {
      type: Date,
      required: true
    },

    endDate: {
      type: Date,
      required: true
    },

    status: {
      type: String,
      enum: [
        "UPCOMING",
        "ACTIVE",
        "RETURNED",
        "OVERDUE",
        "CANCELLED"
      ],
      default: "UPCOMING",
      index: true
    },

    returnedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

loanSchema.index({
  borrower: 1,
  status: 1
});

loanSchema.index({
  owner: 1,
  status: 1
});

module.exports = mongoose.model("Loan", loanSchema);