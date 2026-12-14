import { roleEnum } from "../../DB/schema/user.schema.js";

export const endpoint = {
    profile: [roleEnum.customer, roleEnum.admin, roleEnum.restaurant],
    changePassword: [roleEnum.customer, roleEnum.admin, roleEnum.restaurant],
    freezeAccount: [roleEnum.customer],
    restoreAccount: [roleEnum.admin],
    freezeAccountByAdmin: [roleEnum.admin],
    deleteAccount: [roleEnum.admin],
    toggleFavorite: [roleEnum.customer, roleEnum.admin]
}