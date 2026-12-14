import Joi from "joi";
import { generalFields } from "../../middleware/validation.middleware.js";
import { toClosingHour, toHour } from "../../utils/timeSlots/hours.js";

const closingAfterOpening = (value, helpers) => {
    if (value.openingTime && value.closingTime &&
        toClosingHour(value.closingTime) <= toHour(value.openingTime)) {
        return helpers.message("Closing time must be after opening time");
    }
    return value;
};

export const addRestaurant = {
    body: Joi.object().keys({
        name: generalFields.restaurantName.required(),
        description: generalFields.description,
        location: generalFields.location.required(),
        vibe: generalFields.vibe,
        openingTime: generalFields.time,
        closingTime: generalFields.time,
    }).custom(closingAfterOpening).required().options({ allowUnknown: false }),
}

export const updateRestaurant = {
    params: Joi.object().keys({
        restaurantId: generalFields.id.required(),
    }).required(),
    body: Joi.object().keys({
        name: generalFields.restaurantName.required(),
        description: generalFields.description,
        location: generalFields.location.required(),
        vibe: generalFields.vibe,
        openingTime: generalFields.time,
        closingTime: generalFields.time,
    }).custom(closingAfterOpening).required().options({ allowUnknown: false }),
}

export const restoreRestaurant = {
    params: Joi.object().keys({
        restaurantId: generalFields.id.required(),
    }).required(),
}

export const softDeleteRestaurant = {
    params: Joi.object().keys({
        restaurantId: generalFields.id.required(),
    }).required(),
}

export const hardDeleteRestaurant = {
    params: Joi.object().keys({
        restaurantId: generalFields.id.required(),
    }).required(),
}

export const getRestaurant = {
    params: Joi.object().keys({
        slug: generalFields.slug.required(),
    }).required(),
}

export const getTimeSlots = {
    params: Joi.object().keys({
        slug: generalFields.slug.required(),
    }).required(),
    query: Joi.object().keys({
        date: generalFields.date,
    }).required(),
}

export const addTable = {
    params: Joi.object().keys({
        restaurantId: generalFields.id.required(),
    }).required(),
    body: Joi.object().keys({
        tableNumber: generalFields.tableNumber.required(),
        capacity: generalFields.capacity.required(),
        shape: generalFields.shape.required(),
        position: generalFields.position,
        rotation: generalFields.rotation
    }).required().options({ allowUnknown: false }),
}

export const updateTable = {
    params: Joi.object().keys({
        tableId: generalFields.id.required(),
    }).required(),
    body: Joi.object().keys({
        tableNumber: generalFields.tableNumber,
        capacity: generalFields.capacity,
        shape: generalFields.shape,
        position: generalFields.position,
        rotation: generalFields.rotation
    }).required().options({ allowUnknown: false }),
}