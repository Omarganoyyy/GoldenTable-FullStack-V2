import { Router } from "express";
import * as userService from './user.service.js'
import { authenticate, authorization } from "../../middleware/authentication.middle.js";
import { tokenTypeEnum } from "../../utils/security/token.security.js";
import { endpoint } from "./user.authorization.js";
const router = Router()

router.get('/profile',authenticate({ tokenType: tokenTypeEnum.access }),authorization({ accessRoles: endpoint.profile }),userService.profile)

export default router