import { roleEnum } from "../../DB/schema/user.schema.js";

export const endpoint = {
    addRestaurant: [roleEnum.admin, roleEnum.restaurant],
    addTable: [roleEnum.admin, roleEnum.restaurant],
    updateTable: [roleEnum.admin, roleEnum.restaurant],
    updateRestaurant: [roleEnum.admin, roleEnum.restaurant],
    deletedRestaurants: [roleEnum.admin],
    restoreRestaurant: [roleEnum.admin],
    softDeleteRestaurant: [roleEnum.admin],
    hardDeleteRestaurant: [roleEnum.admin],
}