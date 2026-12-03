import express from "express";
import {
  getAllRestaurants,
  getRestaurantById,
} from "./restaurant-controller.js";

import { body, param } from "express-validator";

const restaurantRouter = express.Router();

/**
 * @api {get} / Request all restaurants
 * @apiName GetAllRestaurants
 * @apiGroup Restaurants
 * @apiDescription Retrieves a list of all available restaurants.
 *
 * @apiSuccess {Object[]} restaurants List of restaurants.
 */

restaurantRouter.route("/").get(getAllRestaurants);

/**
 * @api {get} /:id Request restaurant by ID
 * @apiName GetRestaurantById
 * @apiGroup Restaurants
 * @apiDescription Retrieves details of a specific restaurant using its ID.
 *
 * @apiParam {Number} id Restaurant's ID.
 *
 * @apiSuccess {object} restaurant Restaurant information.
 */

restaurantRouter.route("/:id").get(param("id").isNumeric(), getRestaurantById);

export default restaurantRouter;
