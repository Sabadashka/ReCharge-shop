const jwt = require("jsonwebtoken");

module.exports = function (role) {
    return function (req, res, next) {
        if (req.method === 'OPTIONS') {
            next()
        }
        try {
            const jwt_token = req.headers.authorization.split(' ')[1];
            if(!jwt_token) {
                return res.status(401).json({message: "Користувач не авторизований!"});
            }
            const jwt_decoded = jwt.verify(jwt_token, process.env.SECRET_KEY);

            if(jwt_decoded.role !== role) {
                return res.status(403).json({message: "У Вас немає доступу!"});
            }

            req.user = jwt_decoded;
            next()
        }catch(err) {
            res.status(401).json({message: "Користувач не авторизований"});
        }
    }
}
