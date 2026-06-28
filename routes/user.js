const express = require('express');

const router = express.Router();

const user = require('../models/user');


router.get('/signup', (req, res) => {
    res.render('signup');
})

router.get('/login', (req, res) => {
    res.render('login');
})

router.post('/login', async(req, res) => {
   const { email, password } = req.body;
   try {
    const token = await user.matchpasswordandcreatetoken(email, password);

    return res.cookie('token', token).redirect('/');
   } catch(error) {
    return res.render('login', {
        error : 'Invalid email or password',
    });
   }
})

router.post('/signup', async (req, res) => {
    const { fullName, email, password } = req.body;

    try {
        await user.create({ fullName, email, password });
        res.redirect('/');
    } catch (error) {
        if(error.code === 11000)  {    // mongodb shows duplicate error
            return res.render('signup' , {
                error : 'Email already exist use different email',
            });
        }
        console.error("Signup Error:", error);
        return res.render('signup', {
            error: 'An unexpected error occurred during signup. Please try again.'
        });
    }

})

router.get('/logout', (req, res) => {
    res.clearCookie('token').redirect('/');
})

module.exports = router;