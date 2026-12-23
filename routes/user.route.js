import express from "express";
import { login, register, verifyLogin, verifyUser } from "../controllers/user.controller.js";

const userRouter = express.Router();

userRouter.post("/register", register);
userRouter.post("/verify/:verifyToken",verifyUser);
userRouter.post("/login",login);
userRouter.post("/verify-otp",verifyLogin);


export default userRouter;
