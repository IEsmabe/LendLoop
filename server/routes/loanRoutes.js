const express = require("express");
const router = express.Router();
const protect = require("../middleware/authMiddleware");

const {
  getMyLoans,
  getOwnerLoans,
  getLoanById,
  markAsReturned
} = require("../controllers/loanController");

const requireStudent = (req, res, next) => {
  if (req.user.role !== "STUDENT") {
    return res.status(403).json({
      message: "Only students can access loan records."
    });
  }

  next();
};

router.use(protect);
router.use(requireStudent);

// Borrower's loans
router.get("/my", getMyLoans);

// Loans for items owned by the student
router.get("/owner", getOwnerLoans);

// Confirm return
router.patch("/:id/return", markAsReturned);

// Individual loan
router.get("/:id", getLoanById);

module.exports = router;