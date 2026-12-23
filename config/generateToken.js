import jwt from "jsonwebtoken";
import redisClient from "./redis.js";

const generateToken = async(id,res)=>{
    const accessToken = jwt.sign({id},process.env.JWT_SECRET,{
        expiresIn:"1m"
    });

    const refreshToken = jwt.sign({id},process.env.REFRESH_TOKEN_SECRET,{
        expiresIn:"7d"
    });

    const refreshTokenKey = `refresh-token:${id}`;
    await redisClient.set(refreshTokenKey, refreshToken, { EX: 7 * 24 * 60 * 60 });

    const isProduction = process.env.NODE_ENV === "production";

    res.cookie("accessToken", accessToken, {
        httpOnly: true,
        secure: isProduction,
        sameSite: "lax",
        maxAge: 1 * 60 * 1000,
    });

    res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: isProduction,
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return {accessToken,refreshToken}
};


export default generateToken;


export const verifyRefreshToken = async(refreshToken)=>{
    try {
        const decode = jwt.verify(refreshToken,process.env.REFRESH_TOKEN_SECRET);

        const storeToken = await redisClient.get(`refresh-token:${decode.id}`);
        if(storeToken === refreshToken){
            return decode;
        }
        return null;
    } catch (error) {
        console.log(error);
        return null;
    }
}


export const generateAccessToken = async(id,res)=>{
        const accessToken = jwt.sign({id},process.env.JWT_SECRET,{expiresIn:"1m"});
        res.cookie("accessToken",accessToken,{
            httpOnly:true,
            secure:isProduction,
            sameSite:"lax",
            maxAge:1 * 60 * 1000,
        })
    
}