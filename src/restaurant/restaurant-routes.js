import express from "express";
import {
  getAllRestaurants,
  getRestaurantById,
  updateRestaurantById,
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

/**
 * @api {put} /:id Update restaurant by ID
 * @apiName UpdateRestaurantById
 * @apiGroup Restaurants
 * @apiDescription Updates information for a specific restaurant.
 *
 * @apiParam {Number} id Restaurant's ID.
 * @apiBody {String} [name] Restaurant name.
 * @apiBody {String} [address] Restaurant address.
 * @apiBody {String} [phone_number] Restaurant phone number.
 * @apiBody {String} [email] Restaurant email address.
 * @apiBody {String} [String} [opening_hours] Restaurant opening hours.
 * @apiBody {String} [info_text_fi] Restaurant description in Finnish.
 * @apiBody {String} [info_text_eng] Restaurant description in English.
 *
 * @apiSuccess {String} message Restaurant information updated successfully.
 */

restaurantRouter
  .route("/:id")
  .get(param("id").isNumeric(), getRestaurantById)
  .put(param("id").isNumeric(), updateRestaurantById);

export default restaurantRouter;
