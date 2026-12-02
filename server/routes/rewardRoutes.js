const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  getMyRewards
} = require("../controllers/rewardController");

router.use(protect);

router.get("/me", getMyRewards);

module.exports = router;