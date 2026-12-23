import express from "express";
import { getMyProfile, login, refreshToken, register, verifyLogin, verifyUser } from "../controllers/user.controller.js";
import { isAuth } from "../middlewares/isAuth.js";

const userRouter = express.Router();

userRouter.post("/register", register);
userRouter.post("/verify/:verifyToken",verifyUser);
userRouter.post("/login",login);
userRouter.post("/verify-otp",verifyLogin);
userRouter.get("/my",isAuth,getMyProfile);
userRouter.post("/refresh",refreshToken);


export default userRouter;
