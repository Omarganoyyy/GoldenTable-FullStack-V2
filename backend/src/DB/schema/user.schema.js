
import mongoose from "mongoose";

export const roleEnum = {
    customer: "customer",
    admin: "admin",
    restaurant: "restaurant"
};

const userSchema = new mongoose.Schema(
    {
        firstName: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 50
        },

        lastName: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 50
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        phone: {
            type: String,
            trim: true,
            default: null
        },

        profilePicture: {
            type: String,
            default: null
        },

        password: {
            type: String,
            required: true,
            minlength: 8,
            select: false
        },


        // Email Verification
        verifiedEmail: {
            type: Boolean,
            default: false
        },

        confirmEmailOTP: {
            type: String,
            select: false
        },

        confirmEmailOTPExpires: {
            type: Date,
            select: false
        },

        resetPasswordOTP: {
            type: String,
            select: false
        },

        resetPasswordOTPExpires: {
            type: Date,
            select: false
        },

        oldPasswords: [String],

        // Authorization
        role: {
            type: String,
            enum: ["customer", "admin", "restaurant"],
            default: "customer"
        },

        status: {
            type: String,
            enum: ["active", "blocked"],
            default: "active"
        },

        favoriteRestaurants: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Restaurant"
            }
        ],
        
        blockedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        },
        blockedAt: Date,
        restoredAt: Date,
        restoredBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        },
        changeCredentialsTime: Date,
    },
    {
        timestamps: true
    }
);

const UserModel = mongoose.model("User", userSchema);

export default UserModel;
