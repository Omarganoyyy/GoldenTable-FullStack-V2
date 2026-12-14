import { Router } from "express";
import * as restaurantService from './restaurant.service.js'
import { validation } from "../../middleware/validation.middleware.js";
import * as validators from './restaurant.validation.js'
import { tokenTypeEnum } from "../../utils/security/token.security.js";
import { endpoint } from "./restaurant.authorization.js";
import { authorization } from "../../middleware/authorization.middleware.js";
import { authentication } from "../../middleware/authentication.middleware.js";

const router = Router();

router.get("/", authentication({ tokenType: tokenTypeEnum.access }), restaurantService.restaurants);

router.get("/featured", authentication({ tokenType: tokenTypeEnum.access }), restaurantService.featuredRestaurants);

router.get("/:slug", authentication({ tokenType: tokenTypeEnum.access }), validation(validators.getRestaurant), restaurantService.restaurant);

router.post("/", authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRoles: endpoint.addRestaurant }),
    validation(validators.addRestaurant), restaurantService.addRestaurant);

router.patch("/:restaurantId", authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRoles: endpoint.updateRestaurant }),
    validation(validators.updateRestaurant), restaurantService.updateRestaurant);

router.get("/deleted", authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRoles: endpoint.deletedRestaurants }),
    restaurantService.deletedRestaurants);

router.patch("/:restaurantId/restore", authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRoles: endpoint.restoreRestaurant }),
    validation(validators.restoreRestaurant), restaurantService.restoreRestaurant);

router.delete("/:restaurantId", authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRoles: endpoint.softDeleteRestaurant }),
    validation(validators.softDeleteRestaurant), restaurantService.softDeleteRestaurant);

router.delete("/:restaurantId/permanent", authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRoles: endpoint.hardDeleteRestaurant }),
    validation(validators.hardDeleteRestaurant), restaurantService.hardDeleteRestaurant);

router.get("/:slug/time-slot", authentication({ tokenType: tokenTypeEnum.access }),
    validation(validators.getTimeSlots), restaurantService.getTimeSlots)

router.post("/:restaurantId/add-table", authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRoles: endpoint.addTable }),
    validation(validators.addTable), restaurantService.addTable)

router.post("/:tableId/update-table", authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRoles: endpoint.updateTable }),
    validation(validators.updateTable), restaurantService.updateTable)

export default router;