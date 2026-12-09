import UserModel from '../../DB/schema/user.schema.js';
import { encrypt } from '../../utils/security/encryption.security.js';
import { sendEmail, sendForgotPasswordEmail } from '../../utils/email/sendEmail.js';
import { decrypt, encrypt } from '../../utils/security/encryption.security.js';
import { compareHash, generateHash } from '../../utils/security/hash.security.js';
import { generateOTP } from '../../utils/security/otp.security.js';
import { logincredentials } from '../../utils/security/token.security.js';

export const signup = async (req, res, next) => {
    try {
        const { firstName, lastName, email, phone, profilePicture, password, confirmPassword } = req.body;

        if (!firstName || !lastName || !email || !phone || !password || !confirmPassword) {
            return res.status(400).json({ message: "Missing inputs" });
        }

        const normalizedEmail = email.toLowerCase().trim();
        const existingUser = await UserModel.findOne({ email: normalizedEmail });

        if (existingUser) {

            if (existingUser.blockedBy.equals(existingUser._id)) {

                const rawOtp = generateOTP();
                const hashedOtp = await generateHash(rawOtp);
                const otpExpires = new Date(Date.now() + 10 * 60 * 1000);

                await UserModel.updateOne(
                    { _id: existingUser._id },
                    {
                        $set: {
                            status: "active",
                            verifiedEmail: false,
                            confirmEmailOTP: hashedOtp,
                            confirmEmailOTPExpires: otpExpires
                        },
                        $unset: {
                            blockedAt: 1,
                            blockedBy: 1
                        }
                    }
                );
                await sendEmail(normalizedEmail, rawOtp);


                return res.status(200).json({ message: "Your account has been restored. check your email for confirmation" });
            }

            if (existingUser.blockedBy) {
                return res.status(403).json({ message: "This account is blocked" });
            }

            return res.status(409).json({ message: "User already has an account" });
        }

        const encryptedPhone = encrypt(phone);
        const hashedPassword = await generateHash(password);

        const rawOtp = generateOTP();
        const hashedOtp = await generateHash(rawOtp);
        const otpExpires = new Date(Date.now() + 10 * 60 * 1000);

        await UserModel.create({
            firstName,
            lastName,
            email: normalizedEmail,
            phone: encryptedPhone,
            profilePicture,
            password: hashedPassword,
            verifiedEmail: false,
            confirmEmailOTP: hashedOtp,
            confirmEmailOTPExpires: otpExpires
        });

        await sendEmail(normalizedEmail, rawOtp);



        return res.status(201).json({
            message: "User created successfully. Check your email for confirmation"
        });

    } catch (error) {
        return next(error);
    }
};

export const resendConfirmationEmail = async (req, res, next) => {
    try {
        const { email } = req.body;
        const normalizedEmail = email.toLowerCase().trim();

        const user = await UserModel.findOne({ email: normalizedEmail }).select("+confirmEmailOTPExpires");

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        if (user.verifiedEmail) {
            return res.status(400).json({ message: "Email is already verified" });
        }

        if (user.confirmEmailOTPExpires < Date.now()) {
            const rawOtp = generateOTP();
            const hashedOtp = await generateHash(rawOtp);
            const otpExpires = new Date(Date.now() + 10 * 60 * 1000);

            await UserModel.updateOne(
                { _id: user._id },
                {
                    $set: {
                        confirmEmailOTP: hashedOtp,
                        confirmEmailOTPExpires: otpExpires
                    }
                }
            );

            await sendEmail(normalizedEmail, rawOtp);

            return res.status(201).json({
                message: "Verification email sent successfully. Check your email for the new confirmation code"
            });
        }

        return res.status(400).json({ message: "A confirmation email has already been sent. Please check your email." });

    } catch (error) {
        return next(error);
    }
};

export const confirmEmail = async (req, res, next) => {
    try {
        const { email, otp } = req.body;

        if (!otp || !email) {
            return res.status(400).json({ message: "Missing inputs" });
        }

        const normalizedEmail = email.toLowerCase().trim();

        const user = await UserModel.findOne({ email: normalizedEmail })
            .select("+confirmEmailOTP +confirmEmailOTPExpires");

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        if (user.verifiedEmail) {
            return res.status(400).json({ message: "Email is already verified" });
        }

        if (!user.confirmEmailOTP || !user.confirmEmailOTPExpires) {
            return res.status(400).json({ message: "Invalid or expired verification code" });
        }

        if (user.confirmEmailOTPExpires < new Date()) {
            return res.status(400).json({ message: "Verification code has expired" });
        }

        const isOtpValid = await compareHash(String(otp), user.confirmEmailOTP);
        if (!isOtpValid) {
            return res.status(400).json({ message: "Invalid verification code" });
        }

        await UserModel.updateOne(
            { _id: user._id },
            {
                $set: { verifiedEmail: true },
                $unset: {
                    confirmEmailOTP: 1,
                    confirmEmailOTPExpires: 1
                }
            }
        );

        return res.status(200).json({
            message: "Email verified successfully. You can now log in."
        });

    } catch (error) {
        return next(error);
    }
};

export const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "Missing inputs" });
        }

        const normalizedEmail = email.toLowerCase().trim();

        const user = await UserModel.findOne({ email: normalizedEmail }).select("+password");
        if (!user) {
            return res.status(401).json({ message: "Invalid email or password" });
        }

        const isPasswordMatch = await compareHash(password, user.password);
        if (!isPasswordMatch) {
            return res.status(401).json({ message: "Invalid email or password" });
        }

        if (!user.verifiedEmail) {
            return res.status(401).json({ message: "Please verify your email address before logging in" });
        }

        if (user.status === "blocked") {
            return res.status(403).json({ message: "Your account has been blocked" });
        }

        // const decryptedPhone = decrypt(user.phone);

        const credentials = await logincredentials({ user });

        return res.status(200).json({
            message: "Login successful",
            credentials
        });

    } catch (error) {
        return next(error);
    }
};

export const refreshtoken = async (req, res, next) => {
    try {
        const user = await UserModel.findById(req.user._id);

        const credentials = await logincredentials({ user });

        return res.status(200).json({
            message: "Token refreshed successfully",
            credentials
        });

    } catch (error) {
        return next(error);
    }
};

export const forgotPassword = async (req, res, next) => {
    try {
        const { email } = req.body;

        const normalizedEmail = email.toLowerCase().trim();

        const userExists = await UserModel.findOne({ email: normalizedEmail }).select("+resetPasswordOTPExpires");

        if (!userExists) {
            return res.status(404).json({ message: "User not found" });
        }

        if (!userExists.verifiedEmail) {
            return res.status(400).json({ message: "Email is not verified" });
        }

        if (!userExists.resetPasswordOTPExpires) {

            const rawOtp = generateOTP();
            const hashedOtp = await generateHash(rawOtp);
            const otpExpires = new Date(Date.now() + 10 * 60 * 1000);

            await UserModel.updateOne(
                { _id: userExists._id },
                {
                    $set: {
                        resetPasswordOTP: hashedOtp,
                        resetPasswordOTPExpires: otpExpires
                    }
                }
            );

            await sendForgotPasswordEmail(normalizedEmail, rawOtp);

            return res.status(201).json({
                message: "Otp sent successfully. Check your email for the new confirmation code"
            });

        }

        if (userExists.resetPasswordOTPExpires < Date.now()) {
            const rawOtp = generateOTP();
            const hashedOtp = await generateHash(rawOtp);
            const otpExpires = new Date(Date.now() + 10 * 60 * 1000);

            await UserModel.updateOne(
                { _id: userExists._id },
                {
                    $set: {
                        resetPasswordOTP: hashedOtp,
                        resetPasswordOTPExpires: otpExpires
                    }
                }
            );

            await sendForgotPasswordEmail(normalizedEmail, rawOtp);

            return res.status(201).json({
                message: "Otp sent successfully. Check your email for the new confirmation code"
            });
        }

        return res.status(400).json({ message: "Otp has already been sent. Please check your email." });

    } catch (error) {
        return next(error);
    }
};

// export const resendForgotPassword = async (req, res, next) => {
//     try {
//         const { email } = req.body;
//         const normalizedEmail = email.toLowerCase().trim();

//         const user = await UserModel.findOne({ email: normalizedEmail }).select("+resetPasswordOTPExpires");

//         if (!user) {
//             return res.status(404).json({ message: "User not found" });
//         }

//         if (!user.verifiedEmail) {
//             return res.status(400).json({ message: "Email is not verified" });
//         }

//         if (user.resetPasswordOTPExpires < Date.now()) {
//             const rawOtp = generateOTP();
//             const hashedOtp = await generateHash(rawOtp);
//             const otpExpires = new Date(Date.now() + 10 * 60 * 1000);

//             await UserModel.updateOne(
//                 { _id: user._id },
//                 {
//                     $set: {
//                         confirmEmailOTP: hashedOtp,
//                         confirmEmailOTPExpires: otpExpires
//                     }
//                 }
//             );

//             await sendForgotPasswordEmail(normalizedEmail, rawOtp);

//             return res.status(201).json({
//                 message: "Otp sent successfully. Check your email for the new confirmation code"
//             });
//         }

//         return res.status(400).json({ message: "Otp has already been sent. Please check your email." });

//     } catch (error) {
//         return next(error);
//     }
// };

export const resetPassword = async (req, res, next) => {
    try {
        const { email, otp, password, confirmPassword } = req.body;

        if (!otp || !email || !password || !confirmPassword) {
            return res.status(400).json({ message: "Missing inputs" });
        }

        // if (password !== confirmPassword) {
        //     return res.status(400).json({ message: "Passwords do not match" });
        // }

        const normalizedEmail = email.toLowerCase().trim();

        const user = await UserModel.findOne({ email: normalizedEmail })
            .select("+resetPasswordOTP +resetPasswordOTPExpires");

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        if (!user.verifiedEmail) {
            return res.status(400).json({ message: "Email is not verified" });
        }

        if (!user.resetPasswordOTP || !user.resetPasswordOTPExpires) {
            return res.status(400).json({ message: "Invalid or expired verification code" });
        }

        if (user.resetPasswordOTPExpires < new Date()) {
            return res.status(400).json({ message: "Verification code has expired" });
        }

        const isOtpValid = await compareHash(String(otp), user.resetPasswordOTP);
        if (!isOtpValid) {
            return res.status(400).json({ message: "Invalid verification code" });
        }

        await UserModel.updateOne(
            { _id: user._id },
            {
                $set: { password: await generateHash(password) },
                $unset: {
                    resetPasswordOTP: 1,
                    resetPasswordOTPExpires: 1
                }
            }
        );

        return res.status(200).json({
            message: "Password reset successfully."
        });

    } catch (error) {
        return next(error);
    }
};