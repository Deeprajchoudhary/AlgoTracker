const mongoose = require('mongoose');

const problemSchema = mongoose.Schema({
    user : {
        type : mongoose.Schema.Types.ObjectId,
        ref : 'userdata',
        required : true,
    },
    title : {
        type : String,
        required : true,
        trim : true,
    },
    platform : {
        type : String,
        enum : ['LeetCode', 'Codeforces', 'GFG', 'Codechef', 'HackerRank', 'Other'],
        default : 'LeetCode',
    },
    topic : {
        type : String,
        required : true,
        trim : true,
    },
    difficulty : {
        type : String,
        enum : ['Easy', 'Medium', 'Hard'],
        required : true,
    },
    link : {
        type : String,
        trim : true,
    },
    notes : {
        type : String,
        trim : true,
    }
}, { timestamps : true });

const Problem = mongoose.model('problem', problemSchema);

module.exports = Problem;