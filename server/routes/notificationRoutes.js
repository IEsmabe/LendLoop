const express = require("express");
const mongoose = require("mongoose");
const protect = require("../middleware/authMiddleware");
const Notification = require("../models/Notification");

const router = express.Router();
router.use(protect);

router.get("/", async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
    const filter = { recipient: req.user.id };
    const [notifications, total, unreadCount] = await Promise.all([
      Notification.find(filter).populate("actor", "fullName").sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      Notification.countDocuments(filter),
      Notification.countDocuments({ ...filter, isRead: false })
    ]);
    return res.json({ notifications, pagination: { page, limit, total, unreadCount } });
  } catch (error) {
    console.error("Get notifications:", error);
    return res.status(500).json({ message: "Unable to retrieve notifications." });
  }
});

router.patch("/:id/read", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid notification ID." });
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, recipient: req.user.id },
      { $set: { isRead: true, readAt: new Date() } },
      { new: true, runValidators: true }
    );
    if (!notification) return res.status(404).json({ message: "Notification not found." });
    return res.json({ message: "Notification marked as read.", notification });
  } catch (error) {
    console.error("Mark notification read:", error);
    return res.status(500).json({ message: "Unable to update notification." });
  }
});

router.patch("/read-all", async (req, res) => {
  try {
    const result = await Notification.updateMany(
      { recipient: req.user.id, isRead: false },
      { $set: { isRead: true, readAt: new Date() } }
    );
    return res.json({ message: "All notifications marked as read.", modifiedCount: result.modifiedCount });
  } catch (error) {
    console.error("Mark all notifications read:", error);
    return res.status(500).json({ message: "Unable to update notifications." });
  }
});

module.exports = router;
