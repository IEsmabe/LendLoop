const mongoose = require("mongoose");

const chatSchema = new mongoose.Schema({
  participants: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  }],
  item: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Item",
    default: null
  },
  lastMessage: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Message",
    default: null
  }
}, { timestamps: true });

chatSchema.index({ participants: 1, updatedAt: -1 });

module.exports = mongoose.model("Chat", chatSchema);
