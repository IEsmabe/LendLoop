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

const requireStudent = (req, res, next) => {
  if (req.user.role !== "STUDENT") {
    return res.status(403).json({
      message: "Only students can access borrowing requests."
    });
  }

  next();
};

router.use(protect);
router.use(requireStudent);

router.post("/", createRequest);

router.get("/my", getMyRequests);
router.get("/received", getReceivedRequests);
router.get("/:id", getRequestById);

router.patch("/:id/approve", approveRequest);
router.patch("/:id/reject", rejectRequest);
router.patch("/:id/cancel", cancelRequest);

module.exports = router;