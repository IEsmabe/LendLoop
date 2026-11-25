const mongoose = require("mongoose");
const Loan = require("../models/Loan");
const Item = require("../models/Item");
const notificationService = require("./notificationService");

const validateObjectId = (id) => {
  if (!mongoose.isValidObjectId(id)) {
    const error = new Error("Invalid loan ID.");
    error.statusCode = 400;
    throw error;
  }
};

// Get borrower's loans
const getMyLoans = async (userId, page, limit) => {
  const filter = {
    borrower: userId
  };

  const [loans, totalLoans] = await Promise.all([
    Loan.find(filter)
      .populate("item", "title category dailyRate")
      .populate("owner", "fullName")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),

    Loan.countDocuments(filter)
  ]);

  return {
    loans,
    pagination: {
      currentPage: page,
      totalPages: Math.ceil(totalLoans / limit),
      totalLoans,
      limit
    }
  };
};

const getOwnerLoans = async (userId, page, limit) => {
  const filter = {
    owner: userId
  };

  const [loans, totalLoans] = await Promise.all([
    Loan.find(filter)
      .populate("item", "title category dailyRate")
      .populate("borrower", "fullName")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),

    Loan.countDocuments(filter)
  ]);

  return {
    loans,
    pagination: {
      currentPage: page,
      totalPages: Math.ceil(totalLoans / limit),
      totalLoans,
      limit
    }
  };
};

const getLoanById = async (loanId, userId) => {
  validateObjectId(loanId);
  
  return await Loan.findOne({
    _id: loanId,
    $or: [
      { borrower: userId },
      { owner: userId }
    ]
  })
    .populate("item", "title category dailyRate")
    .populate("borrower", "fullName")
    .populate("owner", "fullName")
    .populate("borrowRequest");
};

// Confirm item return
const markLoanAsReturned = async (loanId, ownerId) => {
  validateObjectId(loanId);
  
  const loan = await Loan.findOneAndUpdate(
    {
      _id: loanId,
      owner: ownerId,
      status: { $in: ["UPCOMING", "ACTIVE", "OVERDUE"] }
    },
    {
      $set: {
        status: "RETURNED",
        returnedAt: new Date()
      }
    },
    {
      new: true,
      runValidators: true
    }
  );

  if (!loan) {
    const error = new Error(
      "Loan not found or cannot be marked as returned."
    );
    error.statusCode = 404;
    throw error;
  }

  try {
    const item = await Item.findById(loan.item);

    await notificationService.createNotification({
      recipient: loan.borrower,
      actor: ownerId,
      type: "LOAN_UPDATE",
      title: "Item Return Confirmed",
      message: `${item.title} has been marked as returned.`,
      relatedEntity: {
        entityType: "LOAN",
        entityId: loan._id
      }
    });
  } catch (error) {
    console.error("Loan notification failed:", error);
  }

  return loan;
};

module.exports = {
  getMyLoans,
  getOwnerLoans,
  getLoanById,
  markLoanAsReturned
};