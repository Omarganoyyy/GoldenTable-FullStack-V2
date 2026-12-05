import nodemailer from "nodemailer";
import { verifyEmailTemplate } from "../template/email.template.js";

// WEB_CLIENT_ID="942443388404-am9ioqqsbk0rv7n37go9j3e7o59jev1s.apps.googleusercontent.com"
// APP_EMAIL="omarganoyyy@gmail.com"
// APP_PASSWORD="cwgc ocai zdds wjon"

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: "omarganoyyy@gmail.com",
        pass: "cwgc ocai zdds wjon"
    }
});

export const sendEmail = async ( email, otp ) => {

    const info = await transporter.sendMail({
        from: `"Golden Table" <omarganoyyy@gmail.com>`,
        to: email,
        subject : "Verify Your Email",
        html: verifyEmailTemplate(otp)
    });

    return info;
};
