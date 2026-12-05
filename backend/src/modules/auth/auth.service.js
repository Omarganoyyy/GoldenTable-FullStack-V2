
import UserModel from '../../DB/schema/user.schema.js';
import { sendEmail } from '../../utils/email/sendEmail.js';
import { decrypt, encrypt } from '../../utils/security/encryption.security.js';
import { compareHash, generateHash } from '../../utils/security/hash.security.js';
import { generateOTP } from '../../utils/security/otp.security.js';

export const signup = async (req, res, next) => {
    try {
        const { firstName, lastName, email, phone, profilePicture, password } = req.body;

        if (!firstName || !lastName || !email || !phone || !password) {
            return res.status(400).json({ message: "Missing inputs" });
        }

        const normalizedEmail = email.toLowerCase().trim();

        const userExists = await UserModel.findOne({ email: normalizedEmail });
        if (userExists) {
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

        const decryptedPhone = decrypt(user.phone);

        return res.status(200).json({
            message: "Login successful",
            user: {
                id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                phone: decryptedPhone,
                profilePicture: user.profilePicture,
                role: user.role
            }
        });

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
