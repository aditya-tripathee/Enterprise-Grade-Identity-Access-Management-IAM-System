import jwt from "jsonwebtoken";
import redisClient from "../config/redis.js";
import User from "../models/user.model.js";


export const isAuth = async (req, res, next) => {
    try {
        const token = req.cookies?.accessToken;
        if (!token) {
            return res.status(401).json({ message: "Token not found!" });
        }

        let decodeToken;
        try {
            decodeToken = jwt.verify(token, process.env.JWT_SECRET);
        } catch (err) {
            return res.status(401).json({ message: "Invalid or expired token!" });
        }

        const cachedUser = await redisClient.get(`user:${decodeToken.id}`);
        if (cachedUser) {
            req.user = JSON.parse(cachedUser);
            return next();
        }

        const user = await User.findById(decodeToken.id).select("-password");
        if (!user) {
            return res.status(401).json({ message: "User not found!" });
        }

        await redisClient.set(`user:${decodeToken.id}`, JSON.stringify(user), { EX: 60 * 60 });
        req.user = user;
        return next();
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};