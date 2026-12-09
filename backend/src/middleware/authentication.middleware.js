import { decodedToken, tokenTypeEnum } from "../utils/security/token.security.js";

export const authentication = ({ tokenType = tokenTypeEnum.access } = {}) => {
    return async (req, res, next) => {

        const result = await decodedToken({ res, next, authorization: req.headers.authorization, tokenType });
        if (!result) {
            return;
        }

        if (!result.user?._id || !result.decoded) {
            return res.status(401).json({ message: "Invalid login credentials. Please sign in again." });
        }

        const { user, decoded } = result;
        req.user = user;
        req.decoded = decoded;
        return next();
    }
}
