const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  getMyRewards
} = require("../controllers/rewardController");

// Restrict rewards to students
const requireStudent = (req, res, next) => {
  if (req.user.role !== "STUDENT") {
    return res.status(403).json({
      message: "Only students can access rewards."
    });
  }

  next();
};

router.use(protect);
router.use(requireStudent);

// Retrieve current student's rewards
router.get("/me", getMyRewards);

module.exports = router;