import Joi from "joi";
import { generalFields } from "../../middleware/validation.middleware.js";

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
};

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
};

export const getTables = {
    params: Joi.object().keys({
        restaurantId: generalFields.id.required(),
    }).required(),
};

export const deleteTable = {
    params: Joi.object().keys({
        tableId: generalFields.id.required(),
    }).required(),
};
