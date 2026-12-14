import Joi from "joi";
import { generalFields } from "../../middleware/validation.middleware.js";

export const addRestaurant = {
    body: Joi.object().keys({
        name: generalFields.restaurantName.required(),
        description: generalFields.description,
        location: generalFields.location.required(),
        vibe: generalFields.vibe
    }).required().options({ allowUnknown: false }),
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
    }).min(1).required().options({ allowUnknown: false }),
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