import { roleEnum } from "../../DB/schema/user.schema.js";

export const endpoint = {
    profile: [roleEnum.customer, roleEnum.admin, roleEnum.restaurant]
}