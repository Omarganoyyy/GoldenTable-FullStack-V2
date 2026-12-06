import { decodedToken, tokenTypeEnum } from "../utils/security/token.security.js";

export const authenticate = ({ tokenType = tokenTypeEnum.access } = {}) => {
    return async ( req, res, next ) => {

        req.user = await decodedToken({ next, authorization: req.headers.authorization, tokenType });

        return next();
    }
}

export const authorization =({accessRoles = []} = {}) => {
    return (req, res, next) => {
        if(!accessRoles.includes(req.user.role)){
            return next({ status: 403, message: "insufficient permissions" });
        }
        return next();
    }
}
