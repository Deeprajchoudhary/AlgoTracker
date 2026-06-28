const mongoose = require('mongoose');


const reviewLogSchema = mongoose.Schema({
    problem : {
        type : mongoose.Schema.Types.ObjectId,
        ref : 'problem',
        required : true,
        unique : true,
    },
    user : {
        type : mongoose.Schema.Types.ObjectId,
        ref : 'userdata',
        required : true,
    },
    easeFactor : {
        type : Number,
        default : 2.5,
    },
    interval : {
        type : Number,
        default : 1,
    },
    repetitions : {
        type : Number,
        default : 0,
    },
    nextReviewDate : {
        type : Date,
        default : () => new Date(),
    }, 
    lastReviewedAt : {
        type : Date,
        default : null,
    },
    history : [{
        date : { type : Date, default : () => new Date(), },
        rating : { type : Number, min : 0, max : 5 },
        intervalAfter : Number,
    },
]

}, { timestamps : true });

const ReviewLog = mongoose.model('reviewlog', reviewLogSchema);

module.exports = ReviewLog;