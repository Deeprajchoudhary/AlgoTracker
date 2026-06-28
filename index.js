const express = require('express');
require('dotenv').config();
const path = require('path');
const mongoose = require('mongoose');

const app = express();
const PORT = process.env.PORT;

app.set('view engine', 'ejs');
app.set('views', path.resolve('./views'));

const userRouter = require('./routes/user');
const cookieParser = require('cookie-parser');
const checkforAuthcookie = require('./middlewares/auth');
const problemRouter = require('./routes/problems');

mongoose.connect(process.env.Mongodb_URL).then(() => console.log('Mongodb connected'));

app.use(express.json());
app.use(express.urlencoded({extended : false}));
app.use(cookieParser());
app.use(checkforAuthcookie('token'));

app.get('/', async (req, res) => {
    res.render('home', {
        user : req.user,
    });
});

app.use('/user', userRouter);
app.use('/problems', problemRouter);


app.listen(PORT , () => console.log(`Sever started at Port ${PORT}`));