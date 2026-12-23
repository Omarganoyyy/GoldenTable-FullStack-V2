import Joi from "joi";
import { generalFields } from "../../middleware/validation.middleware.js";
import { to24h, toMinutes } from "../../utils/timeSlots/restaurant.timeSlot.js";

// Closing earlier than opening is allowed: it means the restaurant closes after midnight.
const closingAfterOpening = (value, helpers) => {
    if (value.openingTime === undefined || value.closingTime === undefined) {
        return value;
    }

    const open = toMinutes(to24h(value.openingTime));
    const close = toMinutes(to24h(value.closingTime));

    if (!Number.isFinite(open) || !Number.isFinite(close)) {
        return value;
    }

    if (open === close) {
        return helpers.message("Opening and closing time cannot be the same");
    }

    return value;
};

export const addRestaurant = {
    body: Joi.object().keys({
        name: generalFields.restaurantName.required(),
        description: generalFields.description,
        location: generalFields.location.required(),
        vibe: generalFields.vibe,
        openingTime: generalFields.time.required(),
        closingTime: generalFields.time.required(),
    }).custom(closingAfterOpening).required().options({ allowUnknown: false }),
}

export const updateRestaurant = {
    params: Joi.object().keys({
        restaurantId: generalFields.id.required(),
    }).required(),
    body: Joi.object().keys({
        name: generalFields.restaurantName,
        description: generalFields.description,
        location: generalFields.location,
        vibe: generalFields.vibe,
        openingTime: generalFields.time,
        closingTime: generalFields.time,
    }).custom(closingAfterOpening).required().options({ allowUnknown: false }),
}

export const updateFeatured = {
    params: Joi.object().keys({
        restaurantId: generalFields.id.required(),
    }).required(),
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
    }).options({ allowUnknown: false }),
}
