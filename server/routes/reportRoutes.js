const express = require("express");
const router = express.Router();

const {
    submitReport,
    getReports
} = require("../controllers/reportController");

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

// Submit report (authenticated users)
router.post("/", protect, submitReport);

// View all reports (Moderator and Admin only)
router.get(
    "/",
    protect,
    authorizeRoles("MODERATOR", "ADMIN"),
    getReports
);

// Update report status (Moderator and Admin only)
router.patch(
    "/:id/status",
    protect,
    authorizeRoles("MODERATOR", "ADMIN"),
    updateReportStatus
);

module.exports = router;
