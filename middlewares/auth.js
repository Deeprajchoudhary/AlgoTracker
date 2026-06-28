const { validatetoken } = require('../services/auth');

function checkforAuthcookie(cookieName) {
    return (req, res, next) => {
        const tokencookievalue = req.cookies?.[cookieName];
        if(!tokencookievalue) return next();

        try {
            const payload = validatetoken(tokencookievalue);
            req.user = payload;
            res.locals.user = payload;
        } catch (error) { }
        return next();

    }
    
}

module.exports = checkforAuthcookie;