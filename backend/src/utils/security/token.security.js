import jwt from "jsonwebtoken";
import UserModel, { roleEnum } from "../../DB/schema/user.schema.js";


export const tokenTypeEnum = {
    access: "access",
    refresh: "refresh"
}
const signatureLevelEnum = {
    bearer: "Bearer",
    system: "System"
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

export const decodedToken = async ({ next, authorization = "", tokenType = tokenTypeEnum.access } = {}) => {
    const [bearer, token] = authorization?.split(" ") || [];
    if (!token || !bearer) {
        return next({ status: 401, message: "missing token parts" });
    }

    let signatures = await getSignatureLevel({ signatureLevel: bearer });

    const decoded = verifyToken({
        token,
        secret: tokenType === tokenTypeEnum.access ? signatures.accessSignature : signatures.refreshSignature
    });

    const user = await UserModel.findById(decoded.id);
    if (!user) {
        return next({ status: 401, message: "user not found" });
    }

    return user;
}


export const logincredentials = async ({ user } = {}) => {

    let signatures = await getSignatureLevel({ signatureLevel: user.role != roleEnum.customer ? signatureLevelEnum.system : signatureLevelEnum.bearer });

    const accessToken = await generateToken({ payload: { id: user._id }, secret: signatures.accessSignature });
    const refreshToken = await generateToken({
        payload: { id: user._id },
        secret: signatures.refreshSignature,
        options: { expiresIn: Number(process.env.REFRESH_TOKEN_EXPIRES_IN) }
    });


    return { accessToken, refreshToken };
}