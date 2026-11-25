const mongoose = require("mongoose");
const BorrowRequest = require("../models/BorrowRequest");
const Item = require("../models/Item");
const Loan = require("../models/Loan");
const notificationService = require("./notificationService");

const validateObjectId = (id) => {
  if (!mongoose.isValidObjectId(id)) {
    const error = new Error("Invalid borrowing request ID.");
    error.statusCode = 400;
    throw error;
  }
};

const createBorrowRequest = async ({
  borrowerId,
  itemId,
  startDate,
  endDate,
  message
}) => {
  validateObjectId(id);
  
  const item = await Item.findOne({
    _id: itemId,
    status: "AVAILABLE"
  });

  if (!item) {
    const error = new Error("Item not found or unavailable.");
    error.statusCode = 404;
    throw error;
  }

  if (item.owner.toString() === borrowerId.toString()) {
    const error = new Error("You cannot borrow your own item.");
    error.statusCode = 400;
    throw error;
  }

  const start = new Date(startDate);
  const end = new Date(endDate);

  if (
    Number.isNaN(start.getTime()) ||
    Number.isNaN(end.getTime()) ||
    start <= new Date() ||
    end <= start
  ) {
    const error = new Error("Invalid borrowing dates.");
    error.statusCode = 400;
    throw error;
  }

  // Prevent overlapping pending requests by the same borrower
  const existingRequest = await BorrowRequest.findOne({
    borrower: borrowerId,
    item: itemId,
    status: "PENDING",
    startDate: { $lt: end },
    endDate: { $gt: start }
  });

  if (existingRequest) {
    const error = new Error(
      "You already have a pending request for this period."
    );
    error.statusCode = 409;
    throw error;
  }

  // Check existing loans
  const overlappingLoan = await Loan.findOne({
    item: itemId,
    status: { $in: ["UPCOMING", "ACTIVE", "OVERDUE"] },
    startDate: { $lt: end },
    endDate: { $gt: start }
  });

  if (overlappingLoan) {
    const error = new Error(
      "The item is already reserved for the selected dates."
    );
    error.statusCode = 409;
    throw error;
  }

  const borrowRequest = await BorrowRequest.create({
    borrower: borrowerId,
    item: itemId,
    owner: item.owner,
    startDate: start,
    endDate: end,
    message: message || ""
  });

  // Notify item owner
  try {
    const borrower = await require("../models/User").findById(borrowerId);

    await notificationService.createNotification({
      recipient: item.owner,
      actor: borrowerId,
      type: "BORROW_REQUEST",
      title: "New Borrowing Request",
      message: `${borrower.fullName} requested to borrow ${item.title}.`,
      relatedEntity: {
        entityType: "BORROW_REQUEST",
        entityId: borrowRequest._id
      }
    });
  } catch (error) {
    console.error("Borrow request notification failed:", error);
  }

  return borrowRequest;
};

// Get requests submitted by a student
const getMyRequests = async (userId, page, limit) => {
  const filter = {
    borrower: userId
  };

  const [requests, totalRequests] = await Promise.all([
    BorrowRequest.find(filter)
      .populate("item", "title category dailyRate")
      .populate("owner", "fullName")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),

    BorrowRequest.countDocuments(filter)
  ]);

  return {
    requests,
    pagination: {
      currentPage: page,
      totalPages: Math.ceil(totalRequests / limit),
      totalRequests,
      limit
    }
  };
};

// Get requests for items owned by a student
const getReceivedRequests = async (userId, page, limit) => {
  const filter = {
    owner: userId
  };

  const [requests, totalRequests] = await Promise.all([
    BorrowRequest.find(filter)
      .populate("item", "title category dailyRate")
      .populate("borrower", "fullName email")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),

    BorrowRequest.countDocuments(filter)
  ]);

  return {
    requests,
    pagination: {
      currentPage: page,
      totalPages: Math.ceil(totalRequests / limit),
      totalRequests,
      limit
    }
  };
};

const getBorrowRequestById = async (id, userId) => {
  validateObjectId(id);
  
  return await BorrowRequest.findOne({
    _id: id,
    $or: [
      { borrower: userId },
      { owner: userId }
    ]
  })
    .populate("item", "title category dailyRate")
    .populate("borrower", "fullName email")
    .populate("owner", "fullName");
};

const approveBorrowRequest = async (requestId, ownerId) => {
  validateObjectId(id);
  
  const session = await mongoose.startSession();

  let approvedRequest;
  let createdLoan;

  try {
    await session.withTransaction(async () => {
      const request = await BorrowRequest.findOne({
        _id: requestId,
        owner: ownerId,
        status: "PENDING"
      }).session(session);

      if (!request) {
        const error = new Error(
          "Pending borrowing request not found."
        );
        error.statusCode = 404;
        throw error;
      }

      const item = await Item.findById(request.item).session(session);

      if (!item || item.status !== "AVAILABLE") {
        const error = new Error("Item is unavailable.");
        error.statusCode = 409;
        throw error;
      }

      // Check for overlapping active, upcoming, or overdue loans
      const overlappingLoan = await Loan.findOne({
        item: request.item,
        status: { $in: ["UPCOMING", "ACTIVE", "OVERDUE"] },
        startDate: { $lt: request.endDate },
        endDate: { $gt: request.startDate }
      }).session(session);

      if (overlappingLoan) {
        const error = new Error(
          "The item already has a conflicting loan."
        );
        error.statusCode = 409;
        throw error;
      }

      request.status = "APPROVED";
      await request.save({ session });

      const [loan] = await Loan.create(
        [{
          borrowRequest: request._id,
          borrower: request.borrower,
          owner: request.owner,
          item: request.item,
          startDate: request.startDate,
          endDate: request.endDate
        }],
        { session }
      );

      approvedRequest = request;
      createdLoan = loan;
    });

  } finally {
    await session.endSession();
  }

  // Notify borrower after successful approval.
  try {
    const item = await Item.findById(approvedRequest.item);

    await notificationService.createNotification({
      recipient: approvedRequest.borrower,
      actor: ownerId,
      type: "REQUEST_APPROVED",
      title: "Borrowing Request Approved",
      message: `Your request to borrow ${item.title} has been approved.`,
      relatedEntity: {
        entityType: "BORROW_REQUEST",
        entityId: approvedRequest._id
      }
    });
  } catch (error) {
    console.error("Approval notification failed:", error);
  }

  return {
    request: approvedRequest,
    loan: createdLoan
  };
};

const rejectBorrowRequest = async (requestId, ownerId) => {
  validateObjectId(id);
  
  const request = await BorrowRequest.findOneAndUpdate(
    {
      _id: requestId,
      owner: ownerId,
      status: "PENDING"
    },
    {
      $set: {
        status: "REJECTED"
      }
    },
    {
      new: true,
      runValidators: true
    }
  );

  if (!request) {
    const error = new Error("Pending borrowing request not found.");
    error.statusCode = 404;
    throw error;
  }

  try {
    const item = await Item.findById(request.item);

    await notificationService.createNotification({
      recipient: request.borrower,
      actor: ownerId,
      type: "REQUEST_REJECTED",
      title: "Borrowing Request Rejected",
      message: `Your request to borrow ${item.title} was rejected.`,
      relatedEntity: {
        entityType: "BORROW_REQUEST",
        entityId: request._id
      }
    });
  } catch (error) {
    console.error("Rejection notification failed:", error);
  }

  return request;
};

const cancelBorrowRequest = async (requestId, borrowerId) => {
  validateObjectId(id);
  
  const request = await BorrowRequest.findOneAndUpdate(
    {
      _id: requestId,
      borrower: borrowerId,
      status: "PENDING"
    },
    {
      $set: {
        status: "CANCELLED"
      }
    },
    {
      new: true,
      runValidators: true
    }
  );

  if (!request) {
    const error = new Error("Pending borrowing request not found.");
    error.statusCode = 404;
    throw error;
  }

  return request;
};

module.exports = {
  createBorrowRequest,
  getMyRequests,
  getReceivedRequests,
  getBorrowRequestById,
  approveBorrowRequest,
  rejectBorrowRequest,
  cancelBorrowRequest
};