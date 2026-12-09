import { roleEnum } from "../../DB/schema/user.schema.js";

export const endpoint = {
    refreshToken: [roleEnum.customer, roleEnum.admin, roleEnum.restaurant],
    forgotPassword: [roleEnum.customer, roleEnum.admin, roleEnum.restaurant]
}