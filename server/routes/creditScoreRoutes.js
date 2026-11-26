
const express = require("express");
const router = express.Router();

const {
    getCreditScore
} = require("../controllers/creditScoreController");

// GET student's credit score
router.get("/:studentId", getCreditScore);

module.exports = router;
