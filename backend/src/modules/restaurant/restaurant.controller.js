import { Router } from "express";
import * as restaurantService from './restaurant.service.js'

const router = Router();

router.get("/", restaurantService.restaurants);
router.get("/featured", restaurantService.featuredRestaurants);
router.get("/:slug", restaurantService.restaurant);
router.post("/", restaurantService.addRestaurant);
router.patch("/:restaurantId", restaurantService.updateRestaurant);
router.get("/deleted", restaurantService.deletedRestaurants);
router.patch("/:restaurantId/restore", restaurantService.restoreRestaurant);
router.delete("/:restaurantId", restaurantService.softDeleteRestaurant);
router.delete("/:restaurantId/permanent", restaurantService.hardDeleteRestaurant);

export default router;