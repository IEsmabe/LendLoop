
const CreditScore = require("../models/CreditScore");
const { STATUS_CODES } = require("../constants/statusCodes");
const { apiResponse } = require("../utils/apiResponse");

// Get a student's credit score
const getCreditScore = async (req, res) => {
    try {
        const { studentId } = req.params;

        const creditScore = await CreditScore.findOne({
            student: studentId
        });

        if (!creditScore) {
            return apiResponse(
                res,
                STATUS_CODES.NOT_FOUND,
                false,
                "Credit score not found",
                null
            );
        }

        return apiResponse(
            res,
            STATUS_CODES.OK,
            true,
            "Credit score retrieved successfully",
            creditScore
        );

    } catch (error) {
        return apiResponse(
            res,
            STATUS_CODES.INTERNAL_SERVER_ERROR,
            false,
            "Failed to retrieve credit score",
            null
        );
    }
};

module.exports = {
    getCreditScore
};
