const mongoose = require("mongoose");
const borrowRequestService = require("../services/borrowRequestService");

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

// Submit borrowing request
const createRequest = async (req, res) => {
  try {
    const {
      itemId,
      startDate,
      endDate,
      message
    } = req.body;

    if (
      typeof itemId !== "string" ||
      !mongoose.isValidObjectId(itemId)
    ) {
      return res.status(400).json({
        message: "Valid item ID is required."
      });
    }

    if (
      message !== undefined &&
      (typeof message !== "string" || message.length > 500)
    ) {
      return res.status(400).json({
        message: "Message must not exceed 500 characters."
      });
    }

    if (!startDate || !endDate) {
      return res.status(400).json({
        message: "Start date and end date are required."
      });
    }

    const request =
      await borrowRequestService.createBorrowRequest({
        borrowerId: req.user.id,
        itemId,
        startDate,
        endDate,
        message
      });

    return res.status(201).json({
      message: "Borrowing request submitted successfully.",
      request
    });

  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        message: error.message
      });
    }

    console.error("Create borrowing request error:", error);

    return res.status(500).json({
      message: "Unable to submit borrowing request."
    });
  }
};

// Get requests submitted by current student
const getMyRequests = async (req, res) => {
  try {
    const pagination = validatePagination(req, res);

    if (!pagination) return;

    const result = await borrowRequestService.getMyRequests(
      req.user.id,
      pagination.page,
      pagination.limit
    );

    return res.json({
      message: "Your borrowing requests retrieved successfully.",
      ...result
    });

  } catch (error) {
    console.error("Get my requests error:", error);

    return res.status(500).json({
      message: "Unable to retrieve borrowing requests."
    });
  }
};

// Get requests received by item owner
const getReceivedRequests = async (req, res) => {
  try {
    const pagination = validatePagination(req, res);

    if (!pagination) return;

    const result =
      await borrowRequestService.getReceivedRequests(
        req.user.id,
        pagination.page,
        pagination.limit
      );

    return res.json({
      message: "Received borrowing requests retrieved successfully.",
      ...result
    });

  } catch (error) {
    console.error("Get received requests error:", error);

    return res.status(500).json({
      message: "Unable to retrieve received requests."
    });
  }
};

const getRequestById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid borrowing request ID."
      });
    }

    const request =
      await borrowRequestService.getBorrowRequestById(
        id,
        req.user.id
      );

    if (!request) {
      return res.status(404).json({
        message: "Borrowing request not found."
      });
    }

    return res.json({
      message: "Borrowing request retrieved successfully.",
      request
    });

  } catch (error) {
    console.error("Get request error:", error);

    return res.status(500).json({
      message: "Unable to retrieve borrowing request."
    });
  }
};

const approveRequest = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid borrowing request ID."
      });
    }

    const result =
      await borrowRequestService.approveBorrowRequest(
        id,
        req.user.id
      );

    return res.json({
      message: "Borrowing request approved successfully.",
      request: result.request,
      loan: result.loan
    });

  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        message: error.message
      });
    }

    console.error("Approve request error:", error);

    return res.status(500).json({
      message: "Unable to approve borrowing request."
    });
  }
};

const rejectRequest = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid borrowing request ID."
      });
    }

    const request =
      await borrowRequestService.rejectBorrowRequest(
        id,
        req.user.id
      );

    return res.json({
      message: "Borrowing request rejected successfully.",
      request
    });

  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        message: error.message
      });
    }

    console.error("Reject request error:", error);

    return res.status(500).json({
      message: "Unable to reject borrowing request."
    });
  }
};

const cancelRequest = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid borrowing request ID."
      });
    }

    const request =
      await borrowRequestService.cancelBorrowRequest(
        id,
        req.user.id
      );

    return res.json({
      message: "Borrowing request cancelled successfully.",
      request
    });

  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        message: error.message
      });
    }

    console.error("Cancel request error:", error);

    return res.status(500).json({
      message: "Unable to cancel borrowing request."
    });
  }
};

module.exports = {
  createRequest,
  getMyRequests,
  getReceivedRequests,
  getRequestById,
  approveRequest,
  rejectRequest,
  cancelRequest
};