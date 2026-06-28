const MIN_EASE_FACTOR = 1.3;

function calculateNextReview({ easeFactor, interval, repetitions }, rating) {
    if (rating < 0 || rating > 5) throw new Error('Enter a valid rating between 0 to 5');

    let newEaseFactor = easeFactor + (0.1 - (5 - rating) * (0.08 + (5 - rating) * 0.02));

    if (newEaseFactor < MIN_EASE_FACTOR) {
        newEaseFactor = MIN_EASE_FACTOR;
    }
        


let newRepetitions;
let  newInterval;

if (rating < 3) {  // failed to recall completly
    newRepetitions = 0;
    newInterval = 1;
} else {  // recalled
    newRepetitions = repetitions + 1;

    if (newRepetitions === 1){
        newInterval = 1;
    } else if (newRepetitions === 2) {
        newInterval = 6;
    } else {
        newInterval = Math.round(interval * newEaseFactor);
    }
}
    const nextReviewDate = new Date();

    nextReviewDate.setDate(nextReviewDate.getDate() + newInterval);

    return {
        easeFactor : newEaseFactor,
        interval : newInterval,
        repetitions : newRepetitions,
        nextReviewDate,
    };
}

module.exports = {
    calculateNextReview,
    MIN_EASE_FACTOR,
}