const rewardService = require("../services/rewardService");

const getMyRewards = async (req, res) => {
  try {
    const page = Number(req.query.page || 1);
    const limit = Number(req.query.limit || 10);

    if (
      !Number.isInteger(page) ||
      !Number.isInteger(limit) ||
      page < 1 ||
      limit < 1 ||
      limit > 50
    ) {
      return res.status(400).json({
        message: "Invalid pagination parameters."
      });
    }

    const result =
      await rewardService.getStudentRewards(
        req.user.id,
        page,
        limit
      );

    return res.json({
      message: "Rewards retrieved successfully.",
      ...result
    });

  } catch (error) {
    console.error("Get rewards error:", error);

    return res.status(500).json({
      message: "Unable to retrieve rewards."
    });
  }
};

module.exports = {
  getMyRewards
};