const express = require('express');

const router = express.Router();

const Problem = require('../models/problem');
const ReviewLog = require('../models/reviewLog');
const { calculateNextReview } = require('../utils/sm-2');



// just check if the user is loged in or not 
router.use((req, res, next) => {
    if (!req.user) return res.redirect('/user/login');
    next();
});




// Dashboard Router 
router.get('/dashboard',async (req, res) => {
    try {
        const userId = req.user._id;
        const now = new Date();

        const allProblems = await Problem.find({ user : userId });
        const allLogs = await ReviewLog.find({ user : userId }).populate('problem');

        // total problems 
        const totalProblems = allProblems.length;

        // total problems due for review till today 
        const dueTodayCount = allLogs.filter((log) => 
            log.problem && log.nextReviewDate <= now 
        ).length;

        // Topic breakdown 
        const topicCounts = {};
        allProblems.forEach((p) => {
            topicCounts[p.topic] = (topicCounts[p.topic] || 0) + 1;
        });

        // difficulty breakdown 

        const difficultyCounts = {Easy : 0, Medium : 0, Hard : 0};
        allProblems.forEach((p) => {
            if(difficultyCounts[p.difficulty] !== undefined) {
                difficultyCounts[p.difficulty]++;
            }
        });

        // streak count 
        const reviewDates = new Set();
        allLogs.forEach((log) => {
            log.history.forEach(h => {
                reviewDates.add(new Date(h.date).toDateString());
            });
        });
        let streak = 0;
        let cursor = new Date();
        while(reviewDates.has(cursor.toDateString())) {
            streak ++;
            cursor.setDate(cursor.getDate() - 1);
        }


        // upcoming reviews 

        const upcoming = {};
        allLogs.forEach(log => {
            if(!log.problem) return;
            const daysFromNow = Math.ceil((log.nextReviewDate - now)/(1000*60*60*24));

            if(daysFromNow >= 0 && daysFromNow <= 7) {
                const datekey = log.nextReviewDate.toDateString();
                if(!upcoming[datekey]) upcoming[datekey] = [];
                upcoming[datekey].push(log.problem.title);
            }
        });

        res.render('problems/dashboard', {
            totalProblems, dueTodayCount, topicCounts,difficultyCounts, streak, upcoming,
        });
    } catch (error) {
        console.error('Error loading dashboard:', error);
        res.redirect('/problems');
    }
});








router.get('/' , async (req, res) => {

    try {
        const problems = await Problem.find({ user : req.user._id }).sort({ createdAt : -1 });
        res.render('problems/list', { problems });
        
    } catch (error) {
        console.error(error);
        res.redirect('/');
    }
});


router.get('/new', (req, res) => {
    return res.render('problems/new');
} )

// review routers 
router.get('/review',async (req, res) => {
    try {
        const dueLogs = await ReviewLog.find({ user : req.user._id, nextReviewDate : { $lte: new Date() }, }).populate('problem').sort({ nextReviewDate : 1 });

        const dueItems = dueLogs.filter((log) => log.problem !== null);

        res.render('problems/review', { dueItems });
    } catch (error) {
        console.error('error loading review queue' , error);
        res.redirect('/problems');
    }
});

// submit a rating 
router.post('/review/:reviewLogId', async (req, res) => {
    const { rating } = req.body;
    const ratingNum = Number(rating);
    try {
        const reviewLog = await ReviewLog.findOne({ _id : req.params.reviewLogId, user : req.user._id });
        console.log('Found reviewLog:', reviewLog);

    if(!reviewLog) return res.redirect('/problems/review');

    const result = calculateNextReview({ 
        easeFactor : reviewLog.easeFactor,
        interval : reviewLog.interval,
        repetitions : reviewLog.repetitions,
     }, ratingNum);

     reviewLog.easeFactor = result.easeFactor;
     reviewLog.interval = result.interval;
     reviewLog.repetitions = result.repetitions;
     reviewLog.nextReviewDate = result.nextReviewDate;
     reviewLog.lastReviewedAt = new Date();
     reviewLog.history.push({
        date: new Date(),
        rating: ratingNum,
        intervalAfter: result.interval,
     });

     await reviewLog.save();
     console.log('Saved reviewLog:', reviewLog); 

     res.redirect('/problems/review');

    } catch (error) {
        console.error('Error submitting review:', error);
        res.redirect('/problems/review');
    }


});




// problem routers
router.post('/', async (req, res) => {
    const { title, platform, topic, difficulty, link, notes } = req.body;

    try {
        const problem =  await Problem.create({ title, platform, topic, difficulty, link, notes, user : req.user._id });

        await ReviewLog.create({ problem : problem._id, user : req.user._id });

        return res.redirect('/problems');
    } catch (error) {
        console.error('Problem creation error :', error);
        res.render('problems/new', {
            error: 'An unexpected error occurred, failed to create the problem. Please try again.'
        });
    }
});



router.post('/:problemId/delete', async(req, res) => {
    try {
        const problem =  await Problem.findOneAndDelete( { _id :  req.params.problemId, user : req.user._id });
        if(problem) {
            await ReviewLog.deleteOne({ problem : problem._id });
        }
        res.redirect('/problems');
        
    } catch (error) {
        console.error(error);
        res.redirect('/problems');
    }
    
});



module.exports = router;