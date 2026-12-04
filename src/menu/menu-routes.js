import express from "express";
import { getMenuByRestaurant, postLikeFood } from "./menu-controller.js";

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
 * @api {post} /api/v1/menu/like/:foodId Like a food item
 * @apiName PostLikeFood
 * @apiGroup Menu
 * @apiVersion 1.0.0
 * @apiDescription Adds a food item to a user's list of favorite foods.
 *
 * @apiParam {Number} foodId Food ID; must be a positive integer.
 * @apiBody {Number} userId User ID; must be a positive integer.
 */
menuRouter.post("/like/:foodId", postLikeFood);

export default menuRouter;
