const express = require("express");
const router = express.Router();
const protect = require("../middleware/authMiddleware");

const {
  createRequest,
  getMyRequests,
  getReceivedRequests,
  getRequestById,
  approveRequest,
  rejectRequest,
  cancelRequest
} = require("../controllers/borrowRequestController");

router.use(protect);

router.post("/", createRequest);

router.get("/my", getMyRequests);
router.get("/received", getReceivedRequests);
router.get("/:id", getRequestById);

router.patch("/:id/approve", approveRequest);
router.patch("/:id/reject", rejectRequest);
router.patch("/:id/cancel", cancelRequest);

module.exports = router;