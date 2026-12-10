
const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 100
    },

    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 2000
    },

    category: {
      type: String,
      required: true,
      trim: true,
      maxlength: 50
    },

    condition: {
      type: String,
      required: true,
      enum: ["NEW", "LIKE_NEW", "GOOD", "FAIR"]
    },

    dailyRate: {
      type: Number,
      required: true,
      min: 0
    },

    archivedAt: {
      type: Date,
      default: null
    },

    status: {
      type: String,
      enum: ["AVAILABLE", "UNAVAILABLE", "ARCHIVED"],
      default: "AVAILABLE"
    }
  },
  {
    timestamps: true
  }
);

// Search index
itemSchema.index({
  title: "text",
  description: "text",
  category: "text"
});

// Efficient item retrieval
itemSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model("Item", itemSchema);