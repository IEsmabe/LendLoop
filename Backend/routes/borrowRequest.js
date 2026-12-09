const express = require("express");
const { apiResponse } = require("../utils/apiResponse");

const router = express.Router();

// Temporary in-memory storage. Replace with a MongoDB model before production.
let borrowingRequests = [];

// Submit a borrowing request
router.post("/request", (req, res) => {
  const { userId, itemId, borrowDate, returnDate } = req.body;

  if (!userId || !itemId || !borrowDate || !returnDate) {
    return apiResponse(res, 400, false, "All fields are required");
  }

  const newRequest = {
    id: borrowingRequests.length + 1,
    userId,
    itemId,
    borrowDate,
    returnDate,
    status: "pending"
  };

  borrowingRequests.push(newRequest);

  return apiResponse(
    res,
    201,
    true,
    "Borrowing request submitted successfully",
    newRequest
  );
});

// View all borrowing requests
router.get("/", (req, res) => {
  return apiResponse(
    res,
    200,
    true,
    "Borrowing requests retrieved successfully",
    borrowingRequests
  );
});

// Approve or reject a borrowing request
router.put("/:id/approval", (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!["approved", "rejected"].includes(status)) {
    return apiResponse(
      res,
      400,
      false,
      "Status must be approved or rejected"
    );
  }

  const request = borrowingRequests.find((entry) => entry.id === Number(id));

  if (!request) {
    return apiResponse(res, 404, false, "Borrowing request not found");
  }

  if (request.status !== "pending") {
    return apiResponse(
      res,
      400,
      false,
      "Request has already been processed"
    );
  }

  request.status = status;

  return apiResponse(
    res,
    200,
    true,
    `Request ${status} successfully`,
    request
  );
});

module.exports = router;
