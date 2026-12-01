const express = require("express");
const mongoose = require("mongoose");
const protect = require("../middleware/authMiddleware");
const Chat = require("../models/Chat");
const Message = require("../models/Message");
const User = require("../models/User");
const Item = require("../models/Item");

const router = express.Router();
router.use(protect);

function isParticipant(chat, userId) {
  return chat.participants.some(id => String(id?._id || id) === String(userId));
}

// Create or retrieve a direct conversation with another ADNU student.
router.post("/", async (req, res) => {
  try {
    const { recipientId, itemId } = req.body || {};
    const currentUserId = req.user.id;

    if (!mongoose.isValidObjectId(recipientId) || String(recipientId) === String(currentUserId)) {
      return res.status(400).json({ message: "Choose a valid student to start a conversation." });
    }

    const recipient = await User.findOne({
      _id: recipientId,
      isEmailVerified: true,
      accountStatus: "ACTIVE"
    }).select("fullName email");
    if (!recipient || !recipient.email?.toLowerCase().endsWith("@adnu.edu.ph")) {
      return res.status(404).json({ message: "The selected ADNU student account could not be found." });
    }

    let item = null;
    if (itemId) {
      if (!mongoose.isValidObjectId(itemId)) return res.status(400).json({ message: "Invalid item ID." });
      item = await Item.findById(itemId).select("_id owner title category");
      if (!item) return res.status(404).json({ message: "The related listing could not be found." });
      if (![String(currentUserId), String(recipientId)].includes(String(item.owner))) {
        return res.status(403).json({ message: "You cannot start a conversation about this listing." });
      }
    }

    const participants = [currentUserId, recipientId].sort();
    let chat = await Chat.findOne({
      participants: { $all: participants, $size: 2 },
      item: item?._id || null
    });

    if (!chat) {
      chat = await Chat.create({ participants, item: item?._id || null });
    }

    await chat.populate([
      { path: "participants", select: "fullName email" },
      { path: "item", select: "title category owner" },
      { path: "lastMessage", populate: { path: "sender", select: "fullName email" } }
    ]);
    return res.status(200).json({ chat });
  } catch (error) {
    console.error("Create conversation error:", error);
    return res.status(500).json({ message: "Unable to start this conversation." });
  }
});

// List only conversations belonging to the authenticated user.
router.get("/", async (req, res) => {
  try {
    const chats = await Chat.find({ participants: req.user.id })
      .populate("participants", "fullName email")
      .populate("item", "title category")
      .populate({ path: "lastMessage", populate: { path: "sender", select: "fullName email" } })
      .sort({ updatedAt: -1 });
    return res.json({ conversations: chats });
  } catch (error) {
    console.error("Get conversations error:", error);
    return res.status(500).json({ message: "Unable to retrieve your conversations." });
  }
});

// Retrieve messages only if the requester is a conversation participant.
router.get("/:chatId/messages", async (req, res) => {
  try {
    const { chatId } = req.params;
    if (!mongoose.isValidObjectId(chatId)) return res.status(400).json({ message: "Invalid conversation ID." });

    const chat = await Chat.findById(chatId).select("participants");
    if (!chat) return res.status(404).json({ message: "Conversation not found." });
    if (!isParticipant(chat, req.user.id)) return res.status(403).json({ message: "You are not a participant in this conversation." });

    const messages = await Message.find({ chat: chatId })
      .populate("sender", "fullName email")
      .sort({ createdAt: 1 })
      .limit(200);
    return res.json({ messages });
  } catch (error) {
    console.error("Get messages error:", error);
    return res.status(500).json({ message: "Unable to retrieve messages." });
  }
});

// Send a message. Sender identity always comes from the verified JWT.
router.post("/:chatId/messages", async (req, res) => {
  try {
    const { chatId } = req.params;
    const content = typeof req.body?.content === "string" ? req.body.content.trim() : "";
    if (!mongoose.isValidObjectId(chatId)) return res.status(400).json({ message: "Invalid conversation ID." });
    if (!content || content.length > 2000) return res.status(400).json({ message: "Message must contain between 1 and 2000 characters." });

    const chat = await Chat.findById(chatId);
    if (!chat) return res.status(404).json({ message: "Conversation not found." });
    if (!isParticipant(chat, req.user.id)) return res.status(403).json({ message: "You are not allowed to send messages in this conversation." });

    const message = await Message.create({ chat: chatId, sender: req.user.id, content });
    await message.populate("sender", "fullName email");
    chat.lastMessage = message._id;
    await chat.save();

    return res.status(201).json({ message });
  } catch (error) {
    console.error("Send message error:", error);
    return res.status(500).json({ message: "Unable to send your message." });
  }
});

module.exports = router;
