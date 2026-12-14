import TokenModel from "../../DB/schema/token.schema.js";
import UserModel from "../../DB/schema/user.schema.js";
import { decrypt } from "../../utils/security/encryption.security.js";
import { compareHash, generateHash } from "../../utils/security/hash.security.js";
import { logoutEnum } from "../../utils/security/token.security.js";

export const profile = async (req, res, next) => {
    try {
        const user = req.user;

        if (req.user.phone) req.user.phone = decrypt(req.user.phone);

        return res.status(200).json({
            message: "User profile retrieved successfully",
            user
        });
    } catch (error) {
        return next(error);
    }
};

export const changePassword = async (req, res, next) => {
    try {
        const { oldPassword, password } = req.body;
        const user = await UserModel.findById(req.user._id).select("+password");

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const isPasswordMatch = await compareHash(oldPassword, user.password);
        if (!isPasswordMatch) {
            return res.status(401).json({ message: "Invalid password" });
        }

        for (const hashPassword of user.oldPasswords || []) {
            if (await compareHash(password, hashPassword)) {
                return res.status(400).json({ message: "New password cannot be the same as any of your previous passwords" });
            }
        }

        const hashedPassword = await generateHash(password);
        await UserModel.updateOne(
            { _id: user._id },
            {
                $set: { password: hashedPassword },
                $push: { oldPasswords: user.password }
            }
        );

        return res.status(200).json({ message: "Password changed successfully" });
    } catch (error) {
        return next(error);
    }
};

export const updateProfile = async (req, res, next) => {
    try {
        const { firstName, lastName, phone } = req.body;
        const user = await UserModel.findById(req.user._id);

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const updatedUser = await UserModel.findByIdAndUpdate(
            { _id: req.user._id },
            { $set: { firstName, lastName, phone } },
            { new: true }
        );

        return res.status(200).json({ message: "Profile updated successfully", user: updatedUser });
    } catch (error) {
        return next(error);
    }
};

export const freezeAccount = async (req, res, next) => {
    try {
        const userExists = await UserModel.findById(req.user._id);

        if (!userExists) {
            return res.status(404).json({ message: "User not found" });
        }
        const user = await UserModel.findByIdAndUpdate(
            { _id: req.user._id, status: "active" },
            {
                $set: {
                    status: "blocked", blockedAt: new Date(), blockedBy: req.user._id,

                },
                $unset: { restoredAt: 1, restoredBy: 1 },
            }
        );

        return res.status(200).json({ message: "Account deleted successfully", user });
    } catch (error) {
        return next(error);
    }
};

export const freezeAccountByAdmin = async (req, res, next) => {
    try {

        const { userId } = req.params;

        const user = await UserModel.findById(userId);

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        if (user.status === "blocked") {
            return res.status(400).json({ message: "Account is already blocked" });
        }

        await UserModel.findByIdAndUpdate(
            { _id: userId, status: "active" },
            {
                $set: {
                    status: "blocked", blockedAt: new Date(), blockedBy: req.user._id,

                },
                $unset: { restoredAt: 1, restoredBy: 1 },
            }
        );

        return res.status(200).json({ message: "Account deleted successfully", user });
    } catch (error) {
        return next(error);
    }
};

export const restoreAccount = async (req, res, next) => {
    try {

        const { userId } = req.params;

        const user = await UserModel.findById(userId);

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        if (user.status === "active") {
            return res.status(400).json({ message: "Account is not blocked" });
        }

        await UserModel.findOneAndUpdate(
            { _id: userId, status: "blocked" },
            {
                $set: {
                    status: "active",
                },
                $unset: { blockedAt: 1, blockedBy: 1 },
                restoredAt: new Date(), restoredBy: req.user._id
            }
        );

        return res.status(200).json({ message: "Account restored successfully", user });
    } catch (error) {
        return next(error);
    }
};

export const logout = async (req, res, next) => {
    try {
        if (!req.user?._id || !req.decoded) {
            return res.status(401).json({ message: "Authentication required. Please sign in again." });
        }

        const { flag } = req.body;
        let status = 200

        switch (flag) {
            case logoutEnum.signoutFromAll:
                await UserModel.updateOne(
                    { _id: req.user._id },
                    { changeCredentialsTime: new Date() })

                break;

            default:
                if (!req.decoded.jti || !req.decoded.iat) {
                    return res.status(401).json({ message: "This token cannot be revoked. Please sign in again." });
                }

                await TokenModel.create({
                    jti: req.decoded.jti,
                    userId: req.user._id,
                    expiresIn: req.decoded.iat + Number(process.env.REFRESH_TOKEN_EXPIRES_IN)
                });
                status = 201
                break;
        }

        return res.status(status).json({ message: "Logged out successfully" });

    } catch (error) {
        return next(error);
    }
};

export const deleteAccount = async (req, res, next) => {
    try {
        const { userId } = req.params;

        const user = await UserModel.findById(userId);

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        if (user.status === "active") {
            return res.status(400).json({ message: "Account is active, please freeze the account first" });
        }

        await UserModel.findByIdAndDelete(userId);

        return res.status(200).json({ message: "Account deleted successfully", user });
    } catch (error) {
        return next(error);
    }
};

export const toggleFavorite = async (req, res, next) => {
    try {
        const { restaurantId } = req.params
        const user = req.user

        if (!restaurantId) {
            return res.status(400).json({ message: "Restaurant ID is required" })
        }

        const isFavourite = user.favoriteRestaurants.some(
            (restaurant) => restaurant.toString() === restaurantId
        )

        if (isFavourite) {
            user.favoriteRestaurants.pull(restaurantId)
        }
        else {
            user.favoriteRestaurants.push(restaurantId)
        }

        await user.save()

        return res.status(200).json({ message: isFavourite ? "Restaurant removed from favorites" : "Restaurant added to favorites", isFavourite: !isFavourite })

    } catch (error) {
        return next(error)
    }
}

export const favourites = async (req, res, next) => {

    try {
        const user = req.user._id

        if (!user) {
            return res.status(404).json({ message: "User not found" })
        }

        const favourites = await UserModel.findById(user).populate("favoriteRestaurants")

        if (!favourites.favoriteRestaurants.length) {
            return res.status(404).json({ message: "No favourites yet" })
        }

        return res.status(200).json({
            message: "favourites retrieved successfully",
            favourites
        })

    } catch (error) {
        return next(error)
    }
}
