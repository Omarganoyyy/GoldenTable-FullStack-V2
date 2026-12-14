import { Router } from "express";
import * as userService from './user.service.js'
import { tokenTypeEnum } from "../../utils/security/token.security.js";
import { endpoint } from "./user.authorization.js";
import { authorization } from "../../middleware/authorization.middleware.js";
import { authentication } from "../../middleware/authentication.middleware.js";
import * as validators from './user.validation.js'
import { validation } from "../../middleware/validation.middleware.js";
const router = Router()

router.get('/profile', authentication({ tokenType: tokenTypeEnum.access }), authorization({ accessRoles: endpoint.profile }), userService.profile)
router.patch('/change-password', authentication({ tokenType: tokenTypeEnum.access }), authorization({ accessRoles: endpoint.changePassword }), validation(validators.changepassword), userService.changePassword)
router.patch('/profile', authentication({ tokenType: tokenTypeEnum.access }), authorization({ accessRoles: endpoint.profile }), validation(validators.updateProfile), userService.updateProfile)
router.delete('/freeze-account', authentication({ tokenType: tokenTypeEnum.access }), authorization({ accessRoles: endpoint.freezeAccount }), userService.freezeAccount)
router.delete('/:userId/freeze-account-by-admin', authentication({ tokenType: tokenTypeEnum.access }), authorization({ accessRoles: endpoint.freezeAccountByAdmin }), userService.freezeAccountByAdmin)
router.patch('/:userId/restore-account', authentication({ tokenType: tokenTypeEnum.access }), authorization({ accessRoles: endpoint.restoreAccount }), userService.restoreAccount)
router.post('/logout', authentication({ tokenType: tokenTypeEnum.access }), userService.logout)
router.delete('/:userId/delete-account', authentication({ tokenType: tokenTypeEnum.access }), authorization({ accessRoles: endpoint.deleteAccount }), userService.deleteAccount)
router.patch('/toggleFavourite/:restaurantId', authentication({ tokenType: tokenTypeEnum.access }), authorization({ accessRoles: endpoint.toggleFavorite }), validation(validators.toggleFavorite), userService.toggleFavorite)
router.patch('/favourites', authentication({ tokenType: tokenTypeEnum.access }), userService.favourites)

export default router