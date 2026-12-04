import express from "express";
import {
  getMenuByRestaurant,
  removeFoodFromRestaurantById,
} from "./menu-controller.js";

import { body, param } from "express-validator";

const menuRouter = express.Router();

/**
 * @api {get} /api/v1/menu/:restaurantId Get a restaurant menu
 * @apiName GetMenuByRestaurant
 * @apiGroup Menu
 * @apiVersion 1.0.0
 * @apiDescription Returns the foods associated with a restaurant. The
 *   `message` values in responses are currently Finnish.
 *
 * @apiParam {Number} restaurantId Restaurant ID; must be a positive integer.
 * @apiQuery {String="L","G","V"} [restriction] Optional dietary restriction
 *   filter: `L`, `G`, or `V`.
 *
 * @apiSuccess {String} message Response message.
 * @apiSuccess {Object[]} data Foods matching the restaurant and optional
 *   restriction. Each item contains the food columns, `category_name_fi`,
 *   and `category_name_eng`.
 *
 * @apiError (400) InvalidRestaurantId The restaurant ID is not a positive
 *   integer.
 * @apiError (400) InvalidRestriction The restriction is not `L`, `G`, or `V`.
 * @apiError (404) MenuNotFound No foods matched the restaurant and optional
 *   restriction.
 * @apiError (500) MenuFetchFailed An error occurred while fetching the menu.
 */
menuRouter.get("/:restaurantId", getMenuByRestaurant);

/**
 * @api {delete} /api/v1/menu/:restaurantId/food/:foodId Remove food from restaurant
 * @apiName RemoveFoodFromRestaurant
 * @apiGroup Menu
 * @apiVersion 1.0.0
 * @apiDescription Removes a food from a restaurant's menu.
 *
 * @apiParam {Number} restaurantId Restaurant ID.
 * @apiParam {Number} foodId Food ID.
 *
 * @apiSuccess {String} message Success message.
 */

menuRouter
  .route("/:restaurantId/food/:foodId")
  .delete(
    param("restaurantId").isNumeric(),
    param("foodId").isNumeric(),
    removeFoodFromRestaurantById,
  );

export default menuRouter;
