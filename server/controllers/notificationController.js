const mongoose = require("mongoose");
const notificationService = require("../services/notificationService");

const getNotifications = async (req, res) => {
  try {
    const page = Number(req.query.page || 1);
    const limit = Number(req.query.limit || 10);

    if (
      !Number.isInteger(page) ||
      !Number.isInteger(limit) ||
      page < 1 ||
      limit < 1 ||
      limit > 50
    ) {
      return res.status(400).json({
        message: "Invalid pagination parameters."
      });
    }

    const result = await notificationService.getNotifications(
      req.user.id,
      page,
      limit
    );

    return res.json({
      message: "Notifications retrieved successfully.",
      ...result
    });

  } catch (error) {
    console.error("Get notifications error:", error);

    return res.status(500).json({
      message: "Unable to retrieve notifications."
    });
  }
};

const markAsRead = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid notification ID."
      });
    }

    const notification =
      await notificationService.markNotificationAsRead(
        id,
        req.user.id
      );

    if (!notification) {
      return res.status(404).json({
        message: "Notification not found."
      });
    }

    return res.json({
      message: "Notification marked as read.",
      notification
    });

  } catch (error) {
    console.error("Mark notification as read error:", error);

    return res.status(500).json({
      message: "Unable to update notification."
    });
  }
};

const markAllAsRead = async (req, res) => {
  try {
    const result =
      await notificationService.markAllNotificationsAsRead(
        req.user.id
      );

    return res.json({
      message: "All notifications marked as read.",
      modifiedCount: result.modifiedCount
    });

  } catch (error) {
    console.error("Mark all notifications as read error:", error);

    return res.status(500).json({
      message: "Unable to update notifications."
    });
  }
};

module.exports = {
  getNotifications,
  markAsRead,
  markAllAsRead
};