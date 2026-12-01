const express = require("express");
const mongoose = require("mongoose");
const protect = require("../middleware/authMiddleware");
const Reward = require("../models/Reward");

const router = express.Router();
router.use(protect);

router.get("/me", async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
    const filter = { student: new mongoose.Types.ObjectId(req.user.id) };
    const [summary, rewards, totalRewards] = await Promise.all([
      Reward.aggregate([{ $match: filter }, { $group: { _id: null, totalPoints: { $sum: "$points" } } }]),
      Reward.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      Reward.countDocuments(filter)
    ]);
    return res.json({
      totalPoints: summary[0]?.totalPoints || 0,
      rewards,
      pagination: { page, limit, totalRewards, totalPages: Math.ceil(totalRewards / limit) }
    });
  } catch (error) {
    console.error("Get rewards:", error);
    return res.status(500).json({ message: "Unable to retrieve your rewards." });
  }
});

module.exports = router;
