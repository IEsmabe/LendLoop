const mongoose = require("mongoose");

const rewardSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    event: {
      type: String,
      required: true,
      enum: [
        "ITEM_LISTED",
        "BORROW_COMPLETED",
        "LEND_COMPLETED"
      ]
    },

    points: {
      type: Number,
      required: true,
      min: 1
    },

    description: {
      type: String,
      required: true,
      trim: true
    },

    reference: {
      type: mongoose.Schema.Types.ObjectId,
      required: true
    }
  },
  {
    timestamps: true
  }
);

// Prevent awarding the same event twice
// for the same student and referenced transaction.
rewardSchema.index(
  {
    student: 1,
    event: 1,
    reference: 1
  },
  {
    unique: true
  }
);

// Efficient reward history retrieval
rewardSchema.index({
  student: 1,
  createdAt: -1
});

module.exports = mongoose.model("Reward", rewardSchema);