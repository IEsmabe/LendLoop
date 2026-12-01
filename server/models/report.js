// naming convention, make it consistent with other models
const mongoose = require("mongoose");

const reportSchema = new mongoose.Schema({

    // Student who submitted the report
    reporter: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    // Type of subject being reported
    subjectType: {
        type: String,
        enum: ["User", "Item", "BorrowRequest"],
        required: true
    },

    // ID of the reported subject
    subjectId: {
        type: mongoose.Schema.Types.ObjectId,
        refPath: "subjectType",
        required: true
    },

    // Reason for submitting the report
    category: {
        type: String,
        enum: [
            "inappropriate_listing",
            "suspicious_user",
            "borrowing_issue",
            "item_not_returned",
            "damaged_item",
            "harassment",
            "other"
        ],
        required: true
    },

    // Detailed explanation
    description: {
        type: String,
        required: true,
        trim: true,
        maxlength: 2000
    },

    // Report handling status
    status: {
        type: String,
        enum: [
            "pending",
            "under_review",
            "resolved",
            "dismissed",
            "referred_to_osa"
        ],
        default: "pending"
    },

    // OSA referral tracking
    referral: {
        referred: {
            type: Boolean,
            default: false
        },

        referredAt: {
            type: Date,
            default: null
        },

        referredBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        notes: {
            type: String,
            default: "",
            maxlength: 1000
        }
    }

}, {
    timestamps: true
});

// Export model
const Report = mongoose.model("Report", reportSchema);

module.exports = Report;
