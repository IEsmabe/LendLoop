
const mongoose = require("mongoose");

const creditScoreSchema = new mongoose.Schema({

    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        unique: true
    },

    score: {
        type: Number,
        default: 500,
        min: 0
    },

    history: [
        {
            reason: {
                type: String,
                required: true
            },

            points: {
                type: Number,
                required: true
            },

            date: {
                type: Date,
                default: Date.now
            }
        }
    ]

}, { timestamps: true });

module.exports = mongoose.model("CreditScore", creditScoreSchema);
