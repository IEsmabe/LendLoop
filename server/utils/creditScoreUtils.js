const CreditScore = require("../models/CreditScore");

//Provisional scoring rules
const SCORE_RULES = {
    ON_TIME_RETURN: 10,
    LATE_RETURN: -15,
    DAMAGED_ITEM: -50,
    LOST_ITEM: -100
};

//Update student's credit score
const updateCreditScore = async (studentId, reason, points) => {

    let creditScore = await CreditScore.findOne({
        student: studentId
    });

    // Create score record
    if (!creditScore) {
        creditScore = new CreditScore({
            student: studentId,
            score: 500
        });
    }

    //Stop score from going below zero
    creditScore.score = Math.max(0, creditScore.score + points);

    //Record score
    creditScore.history.push({
        reason: reason,
        points: points
    });

    await creditScore.save();

    return creditScore;
};

module.exports = {
    SCORE_RULES,
    updateCreditScore
};
