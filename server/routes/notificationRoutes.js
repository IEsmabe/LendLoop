const express = require("express");
const router = express.Router();
const protect = require("../middleware/authMiddleware");

const {
  getNotifications,
  markAsRead,
  markAllAsRead
} = require("../controllers/notificationController");

// Restrict notifications to students
const requireStudent = (req, res, next) => {
  if (req.user.role !== "STUDENT") {
    return res.status(403).json({
      message: "Only students can access notifications."
    });
  }

  next();
};

router.use(protect);
router.use(requireStudent);

// Retrieve notifications
router.get("/", getNotifications);

// Mark all notifications as read
router.patch("/read-all", markAllAsRead);

// Mark individual notification as read
router.patch("/:id/read", markAsRead);

module.exports = router;