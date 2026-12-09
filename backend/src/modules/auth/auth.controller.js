import { Router } from "express";
import * as validators from './auth.validation.js'
import { validation } from "../../middleware/validation.middleware.js";
import * as authService from './auth.service.js'
import { authentication } from "../../middleware/authentication.middleware.js";
import { tokenTypeEnum } from "../../utils/security/token.security.js";
import { authorization } from "../../middleware/authorization.middleware.js";
import { endpoint } from "./auth.authorization.js";
const router = Router()

router.post('/signup', validation(validators.signup), authService.signup)
router.post('/login', validation(validators.login), authService.login)
router.post('/confirm-email', validation(validators.confirmEmail), authService.confirmEmail)
router.post('/resend-confirm-email', validation(validators.resendConfirmEmail), authService.resendConfirmationEmail)
router.post('/refresh-token', authentication({ tokenType: tokenTypeEnum.refresh }), authService.refreshtoken)
router.post('/forgot-password', validation(validators.forgotPassword), authService.forgotPassword)
router.post('/reset-password', validation(validators.resetPassword), authService.resetPassword)

export default router