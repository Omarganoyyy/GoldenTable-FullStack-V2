import joi from "joi";

export const generalFields = {
    firstName: joi.string().min(2).max(20).messages({
        "string.min": "First name must be at least 2 characters long",
        "string.max": "First name must be at most 20 characters long",
        "string.required": "First name is required"
    }),
    lastName: joi.string().min(2).max(20).messages({
        "string.min": "Last name must be at least 2 characters long",
        "string.max": "Last name must be at most 20 characters long",
        "string.required": "Last name is required"
    }),
    email: joi.string().email({ minDomainSegments: 2, maxDomainSegments: 3, tlds: { allow: ['com', 'net', 'org'] } }),
    password: joi.string().pattern(new RegExp(/^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[a-zA-Z]).{8,}$/)).messages({
        "string.pattern.base": "Password must be at least 8 characters long, contain at least one uppercase letter, one lowercase letter, one number and one special character",
    }),
    confirmPassword: joi.string().valid(joi.ref('password')).messages({
        "any.only": "Confirm password must match password",
    }),
    phone: joi.string().pattern(new RegExp(/^(002|\+2)?01[0125][0-9]{8}$/)).messages({
        "string.pattern.base": "Phone number must be 10 digits long",
    }),
    otp: joi.string().length(6).pattern(new RegExp(/^\d{6}$/)).messages({
        "string.length": "OTP must be 6 digits long",
        "string.pattern.base": "OTP must be a number",
    }),
    toggleFavorite: joi.string().hex().length(24).required().messages({
        "string.hex": "Invalid restaurant ID",
        "string.length": "Restaurant ID must be 24 characters long",
        "any.required": "Restaurant ID is required"
    })
}

export const validation = (schema) => {
    return (req, res, next) => {
        const validationError = []

        for (const key of Object.keys(schema)) {
            const validationResult = schema[key].validate(req[key], { abortEarly: false });
            if (validationResult.error) {
                validationError.push({
                    key,
                    details: validationResult.error.details.map(ele => {
                        return {
                            message: ele.message,
                            path: ele.path[0],
                        }
                    })
                })
            }
            if (validationError.length) {
                return res.status(400).json({
                    error_message: "Validation Error",
                    validationError
                });
            }
        }
        next();
    };
};