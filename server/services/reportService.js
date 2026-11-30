
const mongoose = require("mongoose");
const Report = require("../models/report");

// Submit a report
const createReport = async (reportData) => {

    const {
        reporter,
        subjectType,
        subjectId,
        category,
        description
    } = reportData;

    // Check if the reported subject model exists
    const SubjectModel = mongoose.models[subjectType];

    if (!SubjectModel) {
        throw new Error("Invalid reported subject type");
    }

    // Check if the reported subject exists in the database
    const subject = await SubjectModel.findById(subjectId);

    if (!subject) {
        throw new Error("Reported subject not found");
    }

    // Create report
    const report = await Report.create({
        reporter,
        subjectType,
        subjectId,
        category,
        description
    });



    return report;
};


// Get all submitted reports
const getReports = async () => {
  const reports = await Report.find()
    .populate("reporter", "fullName email")
    .populate("subjectId", "fullName email name title status")
    .sort({ createdAt: -1 });

  return reports;
};


const updateReportStatus = async (reportId, status, notes, moderatorId) => {

    // Find report
    const report = await Report.findById(reportId);

    if (!report) {
        throw new Error("Report not found");
    }

    // Update report status
    report.status = status;

    // Record OSA referral information
    if (status === "referred_to_osa") {

    if (!report.referral.referred) {
        report.referral.referred = true;
        report.referral.referredAt = new Date();
        report.referral.referredBy = moderatorId;
    }

    report.referral.notes = notes || report.referral.notes;
    }

    // Save changes
    await report.save();

    return report;
};


module.exports = {
    createReport,
    getReports,
    updateReportStatus
};