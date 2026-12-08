import jwt from "jsonwebtoken";

//Tarkistetaan käyttäjän jwt token
export const authenticateToken = (req, res, next) => {

    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    if (!token) {
        return res.status(401).json({ error: "Token not provided" });
    }

    try {
        //tarkistetaan token ja tallennetaan käyttäjätiedort
        res.locals.user = jwt.verify(token, process.env.JWT_SECRET);

        next();
    } catch (error) {
        return res.status(403).json({ error: "Invalid token" });
    }
};

export const optionalAuthenticateToken = (req, res, next) => {
    const authHeader = req.headers["authorization"];

    if (!authHeader) {
        return next();
    }

    const match = authHeader.match(/^Bearer\s+(\S+)$/i);
    if (!match) {
        return res.status(401).json({ error: "Invalid authorization header" });
    }

    try {
        res.locals.user = jwt.verify(match[1], process.env.JWT_SECRET);
        next();
    } catch (error) {
        return res.status(403).json({ error: "Invalid token" });
    }
};