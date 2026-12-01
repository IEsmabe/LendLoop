const express = require("express");
const protect = require("../middleware/authMiddleware");
const CreditScore = require("../models/CreditScore");

const router = express.Router();
router.use(protect);

router.get("/me", async (req, res) => {
  try {
    let score = await CreditScore.findOne({ student: req.user.id }).lean();
    if (!score) {
      score = await CreditScore.create({ student: req.user.id, score: 500, history: [] });
      score = score.toObject();
    }
    return res.json({ creditScore: score });
  } catch (error) {
    console.error("Get credit score:", error);
    return res.status(500).json({ message: "Unable to retrieve your credit score." });
  }
});

module.exports = router;
