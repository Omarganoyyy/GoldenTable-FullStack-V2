import nodemailer from "nodemailer";
import { forgotPasswordTemplate, verifyEmailTemplate } from "../template/email.template.js";

let transporter;

const getTransporter = () => {
    const appEmail = process.env.APP_EMAIL?.trim();
    const appPassword = process.env.APP_PASSWORD?.replace(/\s+/g, "");

    if (!appEmail || !appPassword) {
        throw new Error("APP_EMAIL and APP_PASSWORD must be set in backend/config/.env.dev");
    }

    if (!transporter) {
        transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: appEmail,
                pass: appPassword,
            }
        });
    }

    return { transporter, appEmail };
};

export const sendEmail = async (email, otp) => {
    const { transporter, appEmail } = getTransporter();

    const info = await transporter.sendMail({
        from: `"Golden Table" <${appEmail}>`,
        to: email,
        subject: "Verify Your Email",
        html: verifyEmailTemplate(otp)
    });

    return info;
};

export const sendForgotPasswordEmail = async (email, otp) => {
    const { transporter, appEmail } = getTransporter();

    const info = await transporter.sendMail({
        from: `"Golden Table" <${appEmail}>`,
        to: email,
        subject: "Reset Your Password",
        html: forgotPasswordTemplate(otp)
    });

    return info;
};