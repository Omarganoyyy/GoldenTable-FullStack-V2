import { Router } from "express";
import * as userService from './user.service.js'
import { tokenTypeEnum } from "../../utils/security/token.security.js";
import { endpoint } from "./user.authorization.js";
import { authorization } from "../../middleware/authorization.middleware.js";
import { authentication } from "../../middleware/authentication.middleware.js";
const router = Router()

router.get('/profile', authentication({ tokenType: tokenTypeEnum.access }), authorization({ accessRoles: endpoint.profile }), userService.profile)

export default router