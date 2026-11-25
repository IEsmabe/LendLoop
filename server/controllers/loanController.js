const mongoose = require("mongoose");
const loanService = require("../services/loanService");

const validatePagination = (req, res) => {
  const page = Number(req.query.page || 1);
  const limit = Number(req.query.limit || 10);

  if (
    !Number.isInteger(page) ||
    !Number.isInteger(limit) ||
    page < 1 ||
    limit < 1 ||
    limit > 50
  ) {
    res.status(400).json({
      message: "Invalid pagination parameters."
    });

    return null;
  }

  return { page, limit };
};

// Get borrower's loans
const getMyLoans = async (req, res) => {
  try {
    const pagination = validatePagination(req, res);

    if (!pagination) return;

    const result = await loanService.getMyLoans(
      req.user.id,
      pagination.page,
      pagination.limit
    );

    return res.json({
      message: "Your loans retrieved successfully.",
      ...result
    });

  } catch (error) {
    console.error("Get my loans error:", error);

    return res.status(500).json({
      message: "Unable to retrieve loans."
    });
  }
};

const getOwnerLoans = async (req, res) => {
  try {
    const pagination = validatePagination(req, res);

    if (!pagination) return;

    const result = await loanService.getOwnerLoans(
      req.user.id,
      pagination.page,
      pagination.limit
    );

    return res.json({
      message: "Your lending records retrieved successfully.",
      ...result
    });

  } catch (error) {
    console.error("Get owner loans error:", error);

    return res.status(500).json({
      message: "Unable to retrieve lending records."
    });
  }
};

const getLoanById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid loan ID."
      });
    }

    const loan = await loanService.getLoanById(
      id,
      req.user.id
    );

    if (!loan) {
      return res.status(404).json({
        message: "Loan not found."
      });
    }

    return res.json({
      message: "Loan retrieved successfully.",
      loan
    });

  } catch (error) {
    console.error("Get loan error:", error);

    return res.status(500).json({
      message: "Unable to retrieve loan."
    });
  }
};

const markAsReturned = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid loan ID."
      });
    }

    const loan = await loanService.markLoanAsReturned(
      id,
      req.user.id
    );

    return res.json({
      message: "Loan marked as returned successfully.",
      loan
    });

  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        message: error.message
      });
    }

    console.error("Mark loan returned error:", error);

    return res.status(500).json({
      message: "Unable to update loan."
    });
  }
};

module.exports = {
  getMyLoans,
  getOwnerLoans,
  getLoanById,
  markAsReturned
};