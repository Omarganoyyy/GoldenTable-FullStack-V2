import jwt from "jsonwebtoken";
import { nanoid } from "nanoid";
import UserModel from "../../DB/schema/user.schema.js";
import TokenModel from "../../DB/schema/token.schema.js";

export const tokenTypeEnum = {
    access: "access",
    refresh: "refresh"
};

export const logoutEnum = {
    signoutFromAll: "signoutFromAll",
    signoutFromCurrentDevice: "signoutFromCurrentDevice"
};

export const generateToken = ({
    payload = {},
    secret = process.env.ACCESS_USER_TOKEN_SIGNATURE,
    options = { expiresIn: Number(process.env.ACCESS_TOKEN_EXPIRES_IN) }
} = {}) => {
    return jwt.sign(payload, secret, options);
};

export const verifyToken = ({
    token = "",
    secret = process.env.ACCESS_USER_TOKEN_SIGNATURE
} = {}) => {
    return jwt.verify(token, secret);
};

export const decodedToken = async ({
    res,
    req,
    next,
    authorization = "",
    tokenType = tokenTypeEnum.access
} = {}) => {

    const [bearer, token] = authorization?.split(" ") || [];

    if (bearer !== "Bearer" || !token) {
        return next({ status: 401, message: "Invalid authorization header" });
    }

    const decoded = verifyToken({
        token,
        secret: tokenType === tokenTypeEnum.access
            ? process.env.ACCESS_USER_TOKEN_SIGNATURE
            : process.env.REFRESH_USER_TOKEN_SIGNATURE
    });

    if (decoded.jti && await TokenModel.findOne({ jti: decoded.jti })) {
        return next({ status: 401, message: "Invalid login credentials" });
    }

    const user = await UserModel.findById(decoded.id);

    if (!user) {
        return next({ status: 401, message: "User not found" });
    }

    if (user.changeCredentialsTime?.getTime() > decoded.iat * 1000) {
        return res.status(401).json({
            message: "Invalid login credentials. Please sign in again."
        });
    }

    return { user, decoded };
};

export const logincredentials = async ({ user } = {}) => {

    const jwtid = nanoid();

    const accessToken = generateToken({
        payload: { id: user._id },
        secret: process.env.ACCESS_USER_TOKEN_SIGNATURE,
        options: {
            jwtid,
            expiresIn: Number(process.env.ACCESS_TOKEN_EXPIRES_IN)
        }
    });

    const refreshToken = generateToken({
        payload: { id: user._id },
        secret: process.env.REFRESH_USER_TOKEN_SIGNATURE,
        options: {
            jwtid,
            expiresIn: Number(process.env.REFRESH_TOKEN_EXPIRES_IN)
        }
    });

    return { accessToken, refreshToken };
};
