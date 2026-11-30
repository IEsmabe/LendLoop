const { STATUS_CODES } = require("../constants/statusCodes");
const { apiResponse } = require("../utils/apiResponse");
const reportService = require("../services/reportService");

// Submit a report
const submitReport = async (req, res) => {
    try {

        const {
            subjectType,
            subjectId,
            category,
            description
        } = req.body;

        // Validate required fields
        if (!subjectType || !subjectId || !category || !description) {
            return apiResponse(
                res,
                STATUS_CODES.BAD_REQUEST,
                false,
                "All report fields are required."
            );
        }

        // Validate subject type
        const allowedSubjects = ["User", "Item", "BorrowRequest"];

        if (!allowedSubjects.includes(subjectType)) {
            return apiResponse(
                res,
                STATUS_CODES.BAD_REQUEST,
                false,
                "Invalid reported subject type."
            );
        }

        // Validate description
        if (typeof description !== "string" || !description.trim()) {
            return apiResponse(
                res,
                STATUS_CODES.BAD_REQUEST,
                false,
                "Description cannot be empty."
            );
        }

        // Get authenticated student's ID
        const reporter = req.user.id;

        // Call service
        const report = await reportService.createReport({
            reporter,
            subjectType,
            subjectId,
            category,
            description
        });

        return apiResponse(
            res,
            STATUS_CODES.CREATED,
            true,
            "Report submitted successfully.",
            report
        );

    } catch (error) {

        if (error.message === "Reported subject not found") {
            return apiResponse(
                res,
                STATUS_CODES.NOT_FOUND,
                false,
                error.message
            );
        }

        if (
            error.name === "ValidationError" ||
            error.name === "CastError"
        ) {
            return apiResponse(
                res,
                STATUS_CODES.BAD_REQUEST,
                false,
                "Invalid report information."
            );
        }

        console.error("Submit Report Error:", error);

        return apiResponse(
            res,
            STATUS_CODES.INTERNAL_SERVER_ERROR,
            false,
            "Failed to submit report."
        );
    }
};


// Get all reports (Moderator and Admin)
const getReports = async (req, res) => {
    try {

        const reports = await reportService.getReports();

        return apiResponse(
            res,
            STATUS_CODES.OK,
            true,
            "Reports retrieved successfully.",
            reports
        );

    } catch (error) {

        console.error("Get Reports Error:", error);

        return apiResponse(
            res,
            STATUS_CODES.INTERNAL_SERVER_ERROR,
            false,
            "Failed to retrieve reports."
        );
    }
};


const updateReportStatus = async (req, res) => {
    try {

        const { id } = req.params;
        const { status, notes } = req.body;

        // Allowed status values
        const allowedStatuses = [
            "pending",
            "under_review",
            "resolved",
            "dismissed",
            "referred_to_osa"
        ];

        // Validate status
        if (!status || !allowedStatuses.includes(status)) {
            return apiResponse(
                res,
                STATUS_CODES.BAD_REQUEST,
                false,
                "Invalid report status."
            );
        }

        // Validate notes
        if (notes !== undefined && typeof notes !== "string") {
            return apiResponse(
                res,
                STATUS_CODES.BAD_REQUEST,
                false,
                "Referral notes must be a string."
            );
        }

        // Require notes to be a string when provided
        if (notes && notes.length > 1000) {
            return apiResponse(
                res,
                STATUS_CODES.BAD_REQUEST,
                false,
                "Referral notes cannot exceed 1000 characters."
            );
        }

        // Get authenticated moderator/admin ID
        const moderatorId = req.user.id;

        // Call service
        const report = await reportService.updateReportStatus(
            id,
            status,
            notes,
            moderatorId
        );

        return apiResponse(
            res,
            STATUS_CODES.OK,
            true,
            "Report status updated successfully.",
            report
        );

    } catch (error) {

        if (error.message === "Report not found") {
            return apiResponse(
                res,
                STATUS_CODES.NOT_FOUND,
                false,
                error.message
            );
        }

        if (error.name === "CastError") {
            return apiResponse(
                res,
                STATUS_CODES.BAD_REQUEST,
                false,
                "Invalid report ID."
            );
        }

        console.error("Update Report Status Error:", error);

        return apiResponse(
            res,
            STATUS_CODES.INTERNAL_SERVER_ERROR,
            false,
            "Failed to update report status."
        );
    }
};


module.exports = {
    submitReport,
    getReports,
    updateReportStatus
};