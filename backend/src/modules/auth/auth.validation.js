import Joi from "joi";
import { generalFields } from "../../middleware/validation.middleware.js";

export const login = {
    body: Joi.object().keys({
        email: generalFields.email.required(),
        password: generalFields.password.required(),
    }).required().options({ allowUnknown: false }),
}

export const signup = {
    body: login.body.append({
        firstName: generalFields.firstName.required(),
        lastName: generalFields.lastName.required(),
        confirmPassword: generalFields.confirmPassword.required(),
        phone: generalFields.phone.required(),
    }).required().options({ allowUnknown: false }),
}

export const confirmEmail = {
    body: Joi.object().keys({
        email: generalFields.email.required(),
        otp: generalFields.otp.required(),
    }).required().options({ allowUnknown: false }),
}

export const resendConfirmEmail = {
    body: Joi.object().keys({
        email: generalFields.email.required(),
    }).required().options({ allowUnknown: false }),
}

export const forgotPassword = {
    body: Joi.object().keys({
        email: generalFields.email.required(),
    }).required().options({ allowUnknown: false }),
}

export const resetPassword = {
    body: Joi.object().keys({
        email: generalFields.email.required(),
        otp: generalFields.otp.required(),
        password: generalFields.password.required(),
        confirmPassword: generalFields.confirmPassword.required(),
    }).required().options({ allowUnknown: false }),
}