import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || "smtp.gmail.com",
    port: Number(process.env.EMAIL_PORT) || 587,
    secure: Number(process.env.EMAIL_PORT) === 465,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

const sendEMail = async ({ email, to, subject, text, html }) => {
    await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: to || email,
        subject,
        text: text ?? "verify your email",
        html: html ?? "",
    });
};

export default sendEMail;
