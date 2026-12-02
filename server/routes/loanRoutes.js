const express = require("express");
const router = express.Router();
const protect = require("../middleware/authMiddleware");

const {
  getMyLoans,
  getOwnerLoans,
  getLoanById,
  markAsReturned
} = require("../controllers/loanController");

router.use(protect);

router.get("/my", getMyLoans);
router.get("/owner", getOwnerLoans);

router.patch("/:id/return", markAsReturned);

router.get("/:id", getLoanById);

module.exports = router;