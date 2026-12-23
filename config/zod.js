import {z} from "zod";

export const registerSchema = z.object({
    name: z.string().trim().min(3, "Name should be at least 3 characters long"),
    email: z.string().trim().toLowerCase().pipe(z.email("Invalid email address")),
    password: z.string().min(6, "Password should be at least 6 characters long"),
});

export const loginSchema = z.object({
    email: z.string().trim().toLowerCase().pipe(z.email("Invalid email address")),
    password: z.string().min(6, "Password should be at least 6 characters long"),
});

export const verifyOtpSchema = z.object({
    email: z.string().trim().toLowerCase().pipe(z.email("Invalid email address")),
    otp: z.string().min(6, "OTP should be 6 digits"),
});

