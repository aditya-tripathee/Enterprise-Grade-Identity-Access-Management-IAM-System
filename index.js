import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import connectDB from "./config/db.js";
import userRouter from "./routes/user.route.js";
import redisClient from "./config/redis.js";

// app initialized
const app = express();
const PORT = process.env.PORT || 4000;

// middlewares
app.use(express.json());
app.use(cookieParser());

// database connection
connectDB();


// api routes
app.use("/api/v1/user",userRouter);

// error handling middleware
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    message: err.message || "Internal Server Error",
  });
});


// server listening
app.listen(PORT,()=>{
  console.log(`Server is running on port ${PORT}`)
});