import joi from "joi";
import { vibesOptions } from "../DB/schema/restaurant.schema.js";
import { tableShapeEnum } from "../DB/schema/table.schema.js";

export const generalFields = {

    id: joi.string().hex().length(24).messages({
        "string.hex": "Invalid id format",
        "string.length": "Invalid id format",
    }),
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
    restaurantName: joi.string().min(2).max(20).messages({
        "string.min": "Restaurant name must be at least 2 characters long",
        "string.max": "Restaurant name must be at most 20 characters long",
        "string.required": "Restaurant name is required"
    }),
    description: joi.string().min(10).max(100).allow("").messages({
        "string.min": "Description must be at least 10 characters long",
        "string.max": "Description must be at most 100 characters long"
    }),
    location: joi.string().min(1).max(20).messages({
        "string.min": "Location must be at least 1 characters long",
        "string.max": "Location must be at most 20 characters long",
        "string.required": "Location is required"
    }),
    vibe: joi.array().items(joi.string().valid(...vibesOptions)).max(5).unique(),
    slug: joi.string().lowercase().max(100).pattern(/^[a-z0-9]+(-[a-z0-9]+)*$/).messages({
        "string.pattern.base": "Invalid restaurant slug",
    }),
    toggleFavorite: joi.string().hex().length(24).required().messages({
        "string.hex": "Invalid restaurant ID",
        "string.length": "Restaurant ID must be 24 characters long",
        "any.required": "Restaurant ID is required"
    }),
    time: joi.string().pattern(/^(0[1-9]|1[0-2]):00 (AM|PM)$/).messages({
        "string.pattern.base": "Time must be a full hour in 12-hour format, e.g. 07:00 PM",
    }),
    date: joi.string()
        .pattern(/^\d{2}-\d{2}-\d{4}$/)
        .custom((value, helpers) => {
            const [d, m, y] = value.split("-").map(Number);
            const parsed = new Date(Date.UTC(y, m - 1, d));

            const valid =
                parsed.getUTCFullYear() === y &&
                parsed.getUTCMonth() === m - 1 &&
                parsed.getUTCDate() === d;

            return valid ? value : helpers.error("date.invalid");
        })
        .messages({
            "string.pattern.base": "Date must be in DD-MM-YYYY format",
            "date.invalid": "Date is not a real calendar date",
        }),
    tableNumber: joi.string().min(2).max(10).messages({
        "string.min": "Table Number must be at least 2 characters long",
        "string.max": "Table Number must be at most 10 characters long",
        "string.required": "Table Number is required"
    }),
    capacity: joi.number().min(1).max(12).messages({
        "number.min": "Capacity must be at least 1 characters long",
        "number.max": "Capacity must be at most 12 characters long",
        "number.required": "Capacity Number is required"
    }),
    shape: joi.string().valid(...Object.values(tableShapeEnum)),
    position: joi.object({
        x: joi.number().min(0),
        y: joi.number().min(0)
    }),

    rotation: joi.number().valid(0, 90).default(0)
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