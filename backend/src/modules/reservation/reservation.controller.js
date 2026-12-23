import { Router } from "express";
import * as reservationService from './reservation.service.js'
import { authentication } from "../../middleware/authentication.middleware.js";
import { tokenTypeEnum } from "../../utils/security/token.security.js";
const router = Router()

router.get("/:restaurantId/slots", authentication({ tokenType: tokenTypeEnum.access }), reservationService.availableTimeSlots)
router.get("/:restaurantId/available-tables", authentication({ tokenType: tokenTypeEnum.access }), reservationService.availableTables)
router.post("/reserve", authentication({ tokenType: tokenTypeEnum.access }), reservationService.reserve)

export default router

