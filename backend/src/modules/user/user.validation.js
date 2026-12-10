import Joi from "joi";
import { generalFields } from "../../middleware/validation.middleware.js";
import { logoutEnum } from "../../utils/security/token.security.js";

export const changepassword = {
    body: Joi.object().keys({
        oldPassword: generalFields.password.required(),
        password: generalFields.password.not(Joi.ref("oldPassword")).required(),
        confirmPassword: generalFields.confirmPassword.required()
    }).required().options({ allowUnknown: false })
}

export const updateProfile = {
    body: Joi.object().keys({
        firstName: generalFields.firstName,
        lastName: generalFields.lastName,
        phone: generalFields.phone
    }).required().options({ allowUnknown: false })
}

export const logout = {
    body: Joi.object().keys({
        flag: Joi.string().valid(...Object.values(logoutEnum)).default(logoutEnum.signoutFromCurrentDevice)
    }).required().options({ allowUnknown: false })
}

export const toggleFavorite = {
    params: Joi.object({
        restaurantId: generalFields.toggleFavorite
    })
}