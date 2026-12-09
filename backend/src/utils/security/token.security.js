import jwt from "jsonwebtoken";
import { nanoid } from "nanoid";
import UserModel, { roleEnum } from "../../DB/schema/user.schema.js";
import TokenModel from "../../DB/schema/token.schema.js";


export const tokenTypeEnum = {
    access: "access",
    refresh: "refresh"
}
const signatureLevelEnum = {
    bearer: "Bearer",
    system: "System"
}
export const logoutEnum = {
    signoutFromAll: "signoutFromAll",
    signoutFromCurrentDevice: "signoutFromCurrentDevice"
}

export const generateToken = ({
    payload = {},
    secret = process.env.ACCESS_USER_TOKEN_SIGNATURE,
    options = { expiresIn: Number(process.env.ACCESS_TOKEN_EXPIRES_IN) }
} = {}) => {
    return jwt.sign(payload, secret, options);
}

export const verifyToken = ({
    token = "",
    secret = process.env.ACCESS_USER_TOKEN_SIGNATURE
} = {}) => {
    return jwt.verify(token, secret);
}

export const getSignatureLevel = async ({ signatureLevel = signatureLevelEnum.bearer } = {}) => {

    let signatures = { accessSignature: undefined, refreshSignature: undefined };

    switch (signatureLevel) {
        case signatureLevelEnum.system:
            signatures.accessSignature = process.env.ACCESS_SYSTEM_TOKEN_SIGNATURE;
            signatures.refreshSignature = process.env.REFRESH_SYSTEM_TOKEN_SIGNATURE;
            break;
        default:
            signatures.accessSignature = process.env.ACCESS_USER_TOKEN_SIGNATURE;
            signatures.refreshSignature = process.env.REFRESH_USER_TOKEN_SIGNATURE;
            break;
    }

    return signatures;
}

export const decodedToken = async ({ res, req, next, authorization = "", tokenType = tokenTypeEnum.access } = {}) => {
    const [bearer, token] = authorization?.split(" ") || [];
    if (!token || !bearer) {
        return next({ status: 401, message: "missing token parts" });
    }

    let signatures = await getSignatureLevel({ signatureLevel: bearer });

    const decoded = verifyToken({
        token,
        secret: tokenType === tokenTypeEnum.access ? signatures.accessSignature : signatures.refreshSignature
    });

    if (decoded.jti && await TokenModel.findOne({ jti: decoded.jti })) {
        return next({ status: 401, message: "Invalid login credentials" });
    }

    const user = await UserModel.findById(decoded.id);
    if (!user) {
        return next({ status: 401, message: "user not found" });
    }

    if (user.changeCredentialsTime?.getTime() > decoded.iat * 1000) {
        return res.status(401).json({ message: "Invalid login credentials. Please sign in again." });
    }

    return { user, decoded };
}

export const logincredentials = async ({ user } = {}) => {

    let signatures = await getSignatureLevel({ signatureLevel: user.role != roleEnum.customer ? signatureLevelEnum.system : signatureLevelEnum.bearer });

    const jwtid = nanoid();

    const accessToken = await generateToken({
        payload: { id: user._id },
        secret: signatures.accessSignature,
        options: { jwtid, expiresIn: Number(process.env.ACCESS_TOKEN_EXPIRES_IN) }
    });

    const refreshToken = await generateToken({
        payload: { id: user._id },
        secret: signatures.refreshSignature,
        options: { jwtid, expiresIn: Number(process.env.REFRESH_TOKEN_EXPIRES_IN) }
    });


    return { accessToken, refreshToken };
}