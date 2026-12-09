const express = require("express");
const mongoose = require("mongoose");
const protect = require("../middleware/authMiddleware");
const Report = require("../models/Report");

const router = express.Router();
router.use(protect);

function requireAdmin(req, res, next) {
  if (req.user?.role !== "ADMIN") return res.status(403).json({ message: "Only authorized reviewers can access report management." });
  next();
}

router.post("/", async (req, res) => {
  try {
    const { subjectType, subjectId, category, description } = req.body || {};
    const allowedSubjects = ["User", "Item", "BorrowRequest"];
    const allowedCategories = ["inappropriate_listing", "suspicious_user", "borrowing_issue", "item_not_returned", "damaged_item", "harassment", "other"];
    if (!allowedSubjects.includes(subjectType) || !mongoose.isValidObjectId(subjectId)) {
      return res.status(400).json({ message: "Choose a valid subject type and provide its ID." });
    }
    if (!allowedCategories.includes(category)) return res.status(400).json({ message: "Choose a valid report category." });
    if (typeof description !== "string" || description.trim().length < 10 || description.trim().length > 2000) {
      return res.status(400).json({ message: "Description must be between 10 and 2,000 characters." });
    }
    const Subject = mongoose.models[subjectType];
    if (!Subject) return res.status(400).json({ message: "The selected report subject is unavailable." });
    const subject = await Subject.findById(subjectId).select("_id");
    if (!subject) return res.status(404).json({ message: "The reported subject could not be found." });
    const report = await Report.create({
      reporter: req.user.id, subjectType, subjectId, category, description: description.trim()
    });
    return res.status(201).json({ message: "Your report was submitted for review.", report });
  } catch (error) {
    console.error("Submit report:", error);
    return res.status(500).json({ message: "Unable to submit your report." });
  }
});

router.get("/", requireAdmin, async (req, res) => {
  try {
    const reports = await Report.find()
      .populate("reporter", "fullName email")
      .populate("subjectId")
      .populate("referral.referredBy", "fullName")
      .sort({ createdAt: -1 });
    return res.json({ reports });
  } catch (error) {
    console.error("Get reports:", error);
    return res.status(500).json({ message: "Unable to retrieve reports." });
  }
});

router.patch("/:id/status", requireAdmin, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid report ID." });
    const { status, notes = "" } = req.body || {};
    const allowedStatuses = ["pending", "under_review", "resolved", "dismissed", "referred_to_osa"];
    if (!allowedStatuses.includes(status)) return res.status(400).json({ message: "Choose a valid report status." });
    if (typeof notes !== "string" || notes.length > 1000) return res.status(400).json({ message: "Referral notes must not exceed 1,000 characters." });
    const report = await Report.findById(req.params.id);
    if (!report) return res.status(404).json({ message: "Report not found." });
    report.status = status;
    if (status === "referred_to_osa") {
      report.referral.referred = true;
      report.referral.referredAt = report.referral.referredAt || new Date();
      report.referral.referredBy = req.user.id;
      report.referral.notes = notes;
    }
    await report.save();
    return res.json({ message: status === "referred_to_osa" ? "Report marked as referred to OSA." : "Report status updated.", report });
  } catch (error) {
    console.error("Update report status:", error);
    return res.status(500).json({ message: "Unable to update report status." });
  }
});

module.exports = router;
