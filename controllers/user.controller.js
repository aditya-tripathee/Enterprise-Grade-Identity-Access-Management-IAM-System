import { loginSchema, registerSchema, verifyOtpSchema } from "../config/zod.js";
import { TryCatch } from "../middlewares/TryCatch.js";
import mongoSanitize from "express-mongo-sanitize";
import User from "../models/user.model.js";
import redisClient from "../config/redis.js";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { getLoginOtpEmailHtml, getVerifyEmailHtml } from "../config/htmlTemplate.js";
import sendEMail from "../config/Email.js";
import generateToken, { verifyRefreshToken } from "../config/generateToken.js";


export const register = TryCatch(async (req, res) => {
    const sanitizeBody = mongoSanitize.sanitize(req.body ?? {});
    const validation = registerSchema.safeParse(sanitizeBody);
    if (!validation.success) {
        return res.status(400).json({ success: false, error: validation.error.issues[0].message });
    }

    const { name, email, password } = validation.data;

    const rateLimitKey = `register-rate-limit:${req.ip}:${email}`;
    if (await redisClient.get(rateLimitKey)) {
        return res.status(429).json({ success: false, message: "Too many requests, please try again later." })
    };

    const existingUser = await User.findOne({email});
    if(existingUser){
        return res.status(400).json({success:false, error:"User already exists"})
    };

    // password hash 
    const hashPassword = await bcrypt.hash(password,10);

    const verifyToken = crypto.randomBytes(32).toString("hex");
    const verifyKey = `verify:${verifyToken}`;

    const dataToStore = JSON.stringify({
        name,
        email, 
        hashPassword
    });

    await redisClient.set(verifyKey,dataToStore, {EX:300});

    const baseUrl = (process.env.FRONTEND_URL || "http://localhost:5173").replace(/\/+$/, "");
    const verifyUrl = `${baseUrl}/verify/${verifyToken}`;

    const subject = `Verify your email for Account Setup`;
    const text = `Hi ${name}, verify your email by visiting: ${verifyUrl} (expires in 5 minutes).`;
    const html = getVerifyEmailHtml({ name, verifyUrl });
    await sendEMail({ email, subject, text, html });

    await redisClient.set(rateLimitKey,"true",{EX:300});

    res.status(201).json({ success: true, message: "user registered and email sent", data: { name, email } });

});


export const verifyUser = TryCatch(async(req,res)=>{
    const {verifyToken} = req.params;
    if(!verifyToken){
        return res.status(400).json({success:false,error:"Invalid verification token"})
    };
    const verifyKey = `verify:${verifyToken}`;
    const userDataJSON = await redisClient.get(verifyKey);
    if(!userDataJSON){
        return res.status(400).json({success:false,error:"Invalid or expired token"})
    };

    const userData = JSON.parse(userDataJSON);
    const existingUser = await User.findOne({ email: userData?.email });
    if (existingUser) {
        return res.status(400).json({ success: false, message: "User already exists" });
    }

    const newUser = await User.create({
        name: userData?.name,
        email: userData?.email,
        password: userData?.hashPassword,
    });

    await redisClient.del(verifyKey);

    res.status(201).json({
        success: true,
        message: "Account verified successfully",
        data: {
            name: newUser.name,
            email: newUser.email,
        },
    });

});

// 2 factor authentication for login
export const login = TryCatch(async (req, res) => {
    const sanitizeBody = mongoSanitize.sanitize(req.body ?? {});
    const validation = loginSchema.safeParse(sanitizeBody);
    if (!validation.success) {
        return res.status(400).json({ message: validation.error.issues[0].message, success: false });
    }
    const { email, password } = validation.data;
    const rateLimitKey = `login-rate-limit:${req.ip}:${email}`;
    if (await redisClient.get(rateLimitKey)) {
        return res.status(429).json({ success: false, message: "Too many requests, try again in 2 minutes" });
    }
    const existingUser = await User.findOne({ email });
    if (!existingUser) {
        return res.status(404).json({ success: false, message: "Invalid credentials" });
    }

    const comparedPassword = await bcrypt.compare(password, existingUser.password);
    if (!comparedPassword) {
        return res.status(400).json({ success: false, message: "Invalid credentials" });
    }

    const otp = crypto.randomInt(100000, 1000000).toString();
    const otpKey = `otp:${email}`;
    await redisClient.set(otpKey, otp, { EX: 300 });

    const subject = `Your login OTP`;
    const text = `Your OTP is ${otp} (expires in 5 minutes).`;
    const html = getLoginOtpEmailHtml({
        name: existingUser.name,
        otp,
    });
    await sendEMail({ email, subject, text, html });

    await redisClient.set(rateLimitKey, "true", { EX: 120 });

    res.status(200).json({ success: true, message: "OTP sent to your email" });
});


export const verifyLogin = TryCatch(async (req, res) => {
    const sanitizeBody = mongoSanitize.sanitize(req.body ?? {});
    const validation = verifyOtpSchema.safeParse(sanitizeBody);
    if(!validation.success){
        return res.status(400).json({message:validation.error.issues[0].message, success:false});
    };

    const {email,otp} = validation.data;
    const otpKey = await redisClient.get(`otp:${email}`);
    if(!otpKey){
        return res.status(404).json({message:"OTP Expired"})
    };

    if(otpKey !== otp){
        return res.status(400).json({message:"Invalid Otp"})
    };
    await redisClient.del(`otp:${email}`);
    
    let user = await User.findOne({email});
    if(!user){
        return res.status(404).json({message:"User Not Found"})
    };

    const token = await generateToken(user._id, res);
    res.status(200).json({ message: "User login successfully", token, user: { name: user.name, email: user.email } });

});


export const getMyProfile = TryCatch(async (req, res) => {
    const user = req.user;
    return res.status(200).json({ message: "User fetched successfully", user });
});

export const refreshToken = TryCatch(async(req , res)=>{
    const refreshToken = req.cookies.refreshToken;
    if(!refreshToken){
        return res.status(401).json({success:false, message:"Unauthorized"})
    };

    const decodedToken = await verifyRefreshToken(refreshToken);
    if(!decodedToken){
        return res.status(403).json({message:" Forbidden , invalid token"})
    }

    const user = await User.findById(decodedToken.id);
    if(!user){
        return res.status(404).json({message:"User Not Found"})
    };
    const token = await generateToken(user._id, res);
    res.status(200).json({ message: "User login successfully", token, user: { name: user.name, email: user.email } });
});

