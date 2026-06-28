const mongoose = require('mongoose');

const { createHmac ,randomBytes } = require('crypto'); // for hashing password 
const { createtokenforuser } = require('../services/auth');

const userSchema = mongoose.Schema({
    fullName : {
        type : String,
        required : true
    },
    email : {
        type : String,
        required : true,
        unique : true
    },
    salt : {
        type : String
    },
    password : {
        type : String,
        required : true,
    },
    role : {
        type : String,
        enum : ['USER', 'ADMIN'],
        default : 'USER'
    },
}, { timestamps : true });



userSchema.pre("save", async function () {
    const user = this;
    if(!user.isModified('password')) return;
    const salt = randomBytes(16).toString('hex');
    const hashpassword = createHmac('sha256', salt).update(user.password).digest('hex');
    
    this.salt = salt;
    this.password = hashpassword;
});

userSchema.static('matchpasswordandcreatetoken' , async function (email, password) {
    const user = await this.findOne({ email });

    if(!user) throw new Error('user not found');

    const hashedstoredpassword = user.password;

    const userprovidedhashed = createHmac('sha256', user.salt).update(password).digest('hex');

    if(userprovidedhashed !== hashedstoredpassword) throw new Error('Password not matched');

    const token = createtokenforuser(user);

    return token;

    
})





const user = mongoose.model('userdata', userSchema);

module.exports = user;