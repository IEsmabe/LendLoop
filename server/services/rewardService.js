const mongoose = require("mongoose");
const Reward = require("../models/Reward");
const User = require("../models/User");
const REWARD_EVENTS = require("../config/rewardConfig");

// Award points to a student
const awardPoints = async ({
  studentId,
  event,
  reference
}) => {
  if (
    !mongoose.isValidObjectId(studentId) ||
    !mongoose.isValidObjectId(reference)
  ) {
    throw new Error("Invalid reward reference.");
  }

  const rewardEvent = REWARD_EVENTS[event];

  if (!rewardEvent) {
    throw new Error("Invalid reward event.");
  }

  const student = await User.findOne({
    _id: studentId,
    role: "STUDENT"
  });

  if (!student) {
    throw new Error("Invalid reward recipient.");
  }

  try {
    const reward = await Reward.create({
      student: studentId,
      event,
      points: rewardEvent.points,
      description: rewardEvent.description,
      reference
    });

    return {
      awarded: true,
      reward
    };

  } catch (error) {
    // Duplicate rewards are ignored.
    if (error.code === 11000) {
      return {
        awarded: false,
        reward: null
      };
    }

    throw error;
  }
};


// Retrieve a student's total points and reward history
const getStudentRewards = async (
  studentId,
  page,
  limit
) => {
  const filter = {
    student: studentId
  };

  const skip = (page - 1) * limit;

  const [
    totalPointsResult,
    rewards,
    totalRewards
  ] = await Promise.all([
    Reward.aggregate([
      {
        $match: {
          student: new mongoose.Types.ObjectId(studentId)
        }
      },
      {
        $group: {
          _id: null,
          totalPoints: {
            $sum: "$points"
          }
        }
      }
    ]),

    Reward.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Reward.countDocuments(filter)
  ]);

  const totalPoints =
    totalPointsResult.length > 0
      ? totalPointsResult[0].totalPoints
      : 0;

  return {
    totalPoints,
    rewards,
    pagination: {
      currentPage: page,
      totalPages: Math.ceil(totalRewards / limit),
      totalRewards,
      limit
    }
  };
};


module.exports = {
  awardPoints,
  getStudentRewards
};