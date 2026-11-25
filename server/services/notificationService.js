const Notification = require("../models/Notification");
const User = require("../models/User");

const allowedTypes = [
  "BORROW_REQUEST",
  "REQUEST_APPROVED",
  "REQUEST_REJECTED",
  "LOAN_UPDATE"
];

const createNotification = async ({
  recipient,
  actor = null,
  type,
  title,
  message,
  relatedEntity = null
}) => {
  const recipientUser = await User.findById(recipient);

  if (!recipientUser || recipientUser.role !== "STUDENT") {
    throw new Error("Invalid notification recipient.");
  }

  if (!allowedTypes.includes(type)) {
    throw new Error("Invalid notification type.");
  }

  return await Notification.create({
    recipient,
    actor,
    type,
    title,
    message,
    relatedEntity
  });
};

const getNotifications = async (userId, page, limit) => {
  const skip = (page - 1) * limit;

  const filter = {
    recipient: userId
  };

  const [notifications, totalNotifications, unreadCount] =
    await Promise.all([
      Notification.find(filter)
        .populate("actor", "fullName")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      Notification.countDocuments(filter),

      Notification.countDocuments({
        ...filter,
        isRead: false
      })
    ]);

  return {
    notifications,
    pagination: {
      currentPage: page,
      totalPages: Math.ceil(totalNotifications / limit),
      totalNotifications,
      unreadCount,
      limit
    }
  };
};

const markNotificationAsRead = async (notificationId, userId) => {
  return await Notification.findOneAndUpdate(
    {
      _id: notificationId,
      recipient: userId
    },
    {
      $set: {
        isRead: true,
        readAt: new Date()
      }
    },
    {
      new: true,
      runValidators: true
    }
  );
};

const markAllNotificationsAsRead = async (userId) => {
  return await Notification.updateMany(
    {
      recipient: userId,
      isRead: false
    },
    {
      $set: {
        isRead: true,
        readAt: new Date()
      }
    }
  );
};

module.exports = {
  createNotification,
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead
};