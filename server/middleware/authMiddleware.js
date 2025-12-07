const jwt = require("jsonwebtoken");

module.exports = function (req, res, next) {
    if (req.method === 'OPTIONS') {
        next();
    }

    try {
        if (!req.headers.authorization) {
            return res.status(401).json({ message: "Користувач не авторизований1"});
        }

        const jwt_token = req.headers.authorization.split(' ')[1];
        if (!jwt_token) {
            return res.status(401).json({ message: "Користувач не авторизований" });
        }

        const jwt_decoded = jwt.verify(jwt_token, process.env.SECRET_KEY);
        req.user = jwt_decoded;
        console.log(jwt_decoded);
        next();
    } catch (err) {
        res.status(401).json({ message: "Користувач не авторизований11" });
    }
};

