import { roleEnum } from "../../DB/schema/user.schema.js";

export const endpoint = {
    addTable: [roleEnum.admin, roleEnum.restaurant],
    updateTable: [roleEnum.admin, roleEnum.restaurant],
    deleteTable: [roleEnum.admin, roleEnum.restaurant],
};
