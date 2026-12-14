import mongoose from 'mongoose';
import UserModel from '../../DB/schema/user.schema.js';
import { sendEmail, sendForgotPasswordEmail } from '../../utils/email/sendEmail.js';
import { encrypt } from '../../utils/security/encryption.security.js';
import { compareHash, generateHash } from '../../utils/security/hash.security.js';
import { generateOTP } from '../../utils/security/otp.security.js';
import { logincredentials } from '../../utils/security/token.security.js';

const OTP_TTL_MS = 10 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;
const MAX_OTP_ATTEMPTS = 5;

const createOtp = async () => {
    const rawOtp = generateOTP();

    return {
        rawOtp,
        hashedOtp: await generateHash(rawOtp),
        otpExpires: new Date(Date.now() + OTP_TTL_MS)
    };
};

const useOtpAttempt = async (userId, field) => {
    const allowed = await UserModel.findOneAndUpdate(
        { _id: userId, [field]: { $not: { $gte: MAX_OTP_ATTEMPTS } } },
        { $inc: { [field]: 1 } }
    );

    return Boolean(allowed);
};

export const signup = async (req, res, next) => {
    try {
        const {
            firstName,
            lastName,
            email,
            phone,
            profilePicture,
            password,
            confirmPassword
        } = req.body;

        if (
            !firstName ||
            !lastName ||
            !email ||
            !phone ||
            !password ||
            !confirmPassword
        ) {
            return res.status(400).json({
                success: false,
                message: "Missing inputs"
            });
        }

        // Validate password confirmation.
        if (password !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "Passwords do not match"
            });
        }

        const normalizedEmail = email.toLowerCase().trim();

        const existingUser = await UserModel.findOne({
            email: normalizedEmail
        }).select("+password");

        if (existingUser) {

            if (
                existingUser.blockedBy &&
                existingUser.blockedBy.equals(existingUser._id)
            ) {
                const isOwner = await compareHash(password, existingUser.password);

                if (!isOwner) {
                    return res.status(409).json({
                        success: false,
                        message: "User already has an account"
                    });
                }

                const { rawOtp, hashedOtp, otpExpires } = await createOtp();

                existingUser.status = "active";
                existingUser.verifiedEmail = false;
                existingUser.confirmEmailOTP = hashedOtp;
                existingUser.confirmEmailOTPExpires = otpExpires;
                existingUser.confirmEmailAttempts = 0;

                existingUser.blockedAt = undefined;
                existingUser.blockedBy = undefined;

                await existingUser.save();

                await sendEmail(normalizedEmail, rawOtp);

                return res.status(200).json({
                    success: true,
                    message: "Your account has been restored. Check your email for confirmation.",
                    userId: existingUser._id
                });
            }

            if (existingUser.blockedBy) {
                return res.status(403).json({
                    success: false,
                    message: "This account is blocked"
                });
            }

            return res.status(409).json({
                success: false,
                message: "User already has an account"
            });
        }

        // Create new account.
        const encryptedPhone = encrypt(phone);
        const hashedPassword = await generateHash(password);
        const { rawOtp, hashedOtp, otpExpires } = await createOtp();

        const createUser = await UserModel.create({
            firstName,
            lastName,
            email: normalizedEmail,
            phone: encryptedPhone,
            profilePicture,
            password: hashedPassword,
            status: "active",
            verifiedEmail: false,
            confirmEmailOTP: hashedOtp,
            confirmEmailOTPExpires: otpExpires
        });

        await sendEmail(normalizedEmail, rawOtp);

        return res.status(201).json({
            success: true,
            message: "User created successfully. Check your email for confirmation.",
            userId: createUser._id
        });

    } catch (error) {
        return next(error);
    }
};

export const resendConfirmationEmail = async (req, res, next) => {
    try {
        const { userId } = req.body;

        if (!userId) {
            return res.status(400).json({
                message: "User ID is required"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({
                message: "Invalid user ID"
            });
        }

        const user = await UserModel.findById(userId)
            .select("+confirmEmailOTP +confirmEmailOTPExpires");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        if (user.verifiedEmail) {
            return res.status(400).json({
                message: "Email is already verified"
            });
        }

        if (user.status === "blocked") {
            return res.status(403).json({
                message: "Your account has been blocked"
            });
        }

        if (user.confirmEmailOTPExpires) {
            const sentAt = user.confirmEmailOTPExpires.getTime() - OTP_TTL_MS;

            if (Date.now() - sentAt < RESEND_COOLDOWN_MS) {
                return res.status(429).json({
                    message: "Please wait a minute before requesting another code"
                });
            }
        }

        const { rawOtp, hashedOtp, otpExpires } = await createOtp();

        user.confirmEmailOTP = hashedOtp;
        user.confirmEmailOTPExpires = otpExpires;
        user.confirmEmailAttempts = 0;

        await user.save();

        await sendEmail(user.email, rawOtp);

        return res.status(200).json({
            success: true,
            message: "Verification email sent successfully. Check your email for the new confirmation code."
        });

    } catch (error) {
        return next(error);
    }
};

export const confirmEmail = async (req, res, next) => {
    try {
        const { userId, otp } = req.body;

        if (!userId || !otp) {
            return res.status(400).json({
                success: false,
                message: "User ID and OTP are required"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
        }

        if (!/^\d{6}$/.test(String(otp))) {
            return res.status(400).json({
                success: false,
                message: "OTP must contain exactly 6 digits"
            });
        }

        const user = await UserModel.findById(userId)
            .select("+confirmEmailOTP +confirmEmailOTPExpires");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if (user.verifiedEmail) {
            return res.status(400).json({
                success: false,
                message: "Email is already verified"
            });
        }

        if (user.status === "blocked") {
            return res.status(403).json({
                success: false,
                message: "Your account has been blocked"
            });
        }

        if (!user.confirmEmailOTP || !user.confirmEmailOTPExpires) {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired verification code"
            });
        }

        if (user.confirmEmailOTPExpires <= new Date()) {
            return res.status(400).json({
                success: false,
                message: "Verification code has expired. Please request a new one."
            });
        }

        if (!(await useOtpAttempt(user._id, "confirmEmailAttempts"))) {
            return res.status(429).json({
                success: false,
                message: "Too many attempts. Please request a new code."
            });
        }

        const isOtpValid = await compareHash(
            String(otp),
            user.confirmEmailOTP
        );

        if (!isOtpValid) {
            return res.status(400).json({
                success: false,
                message: "Invalid verification code"
            });
        }

        // Generate credentials before committing verification.
        const credentials = await logincredentials({ user });

        // Verify email and consume OTP.
        user.verifiedEmail = true;
        user.confirmEmailOTP = undefined;
        user.confirmEmailOTPExpires = undefined;

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Email verified and login successful",
            credentials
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

        if (user.status === "blocked") {
            return res.status(403).json({ message: "Your account has been blocked" });
        }

        if (!user.verifiedEmail) {
            return res.status(403).json({
                message: "Please verify your email address before logging in",
                code: "EMAIL_NOT_VERIFIED",
                userId: user._id
            });
        }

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

        if (!user) {
            return res.status(401).json({ message: "User not found" });
        }

        if (user.status === "blocked") {
            return res.status(403).json({ message: "Your account has been blocked" });
        }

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

        if (!email) {
            return res.status(400).json({ message: "Email is required" });
        }

        const normalizedEmail = email.toLowerCase().trim();

        const user = await UserModel.findOne({ email: normalizedEmail })
            .select("+resetPasswordOTPExpires");

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        if (!user.verifiedEmail) {
            return res.status(400).json({ message: "Email is not verified" });
        }

        if (user.resetPasswordOTPExpires && user.resetPasswordOTPExpires > new Date()) {
            return res.status(400).json({ message: "Otp has already been sent. Please check your email." });
        }

        const { rawOtp, hashedOtp, otpExpires } = await createOtp();

        await UserModel.updateOne(
            { _id: user._id },
            {
                $set: {
                    resetPasswordOTP: hashedOtp,
                    resetPasswordOTPExpires: otpExpires,
                    resetPasswordAttempts: 0
                }
            }
        );

        await sendForgotPasswordEmail(normalizedEmail, rawOtp);

        return res.status(201).json({
            message: "Otp sent successfully. Check your email for the new confirmation code"
        });

    } catch (error) {
        return next(error);
    }
};

export const resetPassword = async (req, res, next) => {
    try {
        const { email, otp, password, confirmPassword } = req.body;

        if (!otp || !email || !password || !confirmPassword) {
            return res.status(400).json({ message: "Missing inputs" });
        }

        if (password !== confirmPassword) {
            return res.status(400).json({ message: "Passwords do not match" });
        }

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

        if (!(await useOtpAttempt(user._id, "resetPasswordAttempts"))) {
            return res.status(429).json({
                message: "Too many attempts. Request a new code after this one expires."
            });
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