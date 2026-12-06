export const authorization = ({ accessRoles = [] } = {}) => {
    return (req, res, next) => {
        if (!accessRoles.includes(req.user.role)) {
            return next({ status: 403, message: "insufficient permissions" });
        }
        return next();
    }
}
