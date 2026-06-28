const jwt = require('jsonwebtoken');

const secret = process.env.JWT_SECRET;

function createtokenforuser(user) {
    const payload =  {
        _id : user._id,
        fullName : user.fullName,
        email : user.email,
        role : user.role,
    }
    const token = jwt.sign(payload, secret);
    return token;
}

function validatetoken(token) {
    const payload = jwt.verify(token, secret);
    return payload;
}

module.exports = {
    createtokenforuser,
    validatetoken,
}