import express from "express";
import {
  getMenuByRestaurant,
  postLikeFood,
  getFavoriteFoods,
  deleteFavoriteFood,
  removeFoodFromRestaurantById,
  updateFoodById,
  addFoodByRestaurant,
} from "./menu-controller.js";
import { body, param } from "express-validator";
import { upload } from "../middlewares/upload.js";
import { authenticateToken } from "../middlewares/authentication.js";

const menuRouter = express.Router();

/**
 * @api {get} /api/v1/menu/favorites Get the authenticated user's favorite foods
 * @apiName GetFavoriteFoods
 * @apiGroup Menu
 * @apiHeader {String} Authorization Bearer user token.
 */
menuRouter.get("/favorites", authenticateToken, getFavoriteFoods);

/**
 * @api {post} /api/v1/menu/like/:foodId Add a food to the authenticated user's favorites
 * @apiName PostLikeFood
 * @apiGroup Menu
 * @apiHeader {String} Authorization Bearer user token.
 * @apiParam {Number} foodId Food ID; must be a positive integer.
 */
menuRouter
  .route("/like/:foodId")
  .post(param("foodId").isNumeric(), authenticateToken, postLikeFood)
  .delete(param("foodId").isNumeric(), authenticateToken, deleteFavoriteFood);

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
 *   `category_name_eng`, `original_price`, `effective_price`,
 *   `discounted_price`, `is_discounted`, `discount_title`,
 *   `discount_badge`, and `discount_percentage`.
 *
 * @apiError (400) InvalidRestaurantId The restaurant ID is not a positive
 *   integer.
 * @apiError (400) InvalidRestriction The restriction is not `L`, `G`, or `V`.
 * @apiError (404) MenuNotFound No foods matched the restaurant and optional
 *   restriction.
 * @apiError (500) MenuFetchFailed An error occurred while fetching the menu.
 */

/**
 * @api {post} /api/v1/menu/:restaurantId add Food By Restaurant
 * @apiName addFoodByRestaurant
 * @apiGroup Menu
 * @apiDescription Creates a new food item for a restaurant.
 *
 * @apiParam {Number} restaurantId Restaurant ID.
 *
 * @apiBody {String} name_fi Food name in Finnish.
 * @apiBody {String} name_eng Food name in English.
 * @apiBody {String} description_fi Food description in Finnish.
 * @apiBody {String} description_eng Food description in English.
 * @apiBody {Number} price Food price.
 * @apiBody {Boolean} is_available Food availability.
 * @apiBody {Number} category_id Food category ID.
 * @apiBody {String[]} [restrictions] Dietary restriction IDs.
 * @apiBody {File} [image] Food image.
 *
 * @apiSuccess {Number} food_id Created food ID.
 */
menuRouter
  .route("/:restaurantId")
  .get(getMenuByRestaurant)
  .post(
    param("restaurantId").isNumeric(),
    upload.single("image"),
    addFoodByRestaurant,
  );

/**
 * @api {delete} /api/v1/menu/:restaurantId/food/:foodId Remove food from restaurant by ID
 * @apiName removeFoodFromRestaurantById
 * @apiGroup Menu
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

/**
 * @api {put} /api/v1/menu/food/:foodId Update food by ID
 * @apiName updateFoodById
 * @apiGroup Menu
 * @apiDescription Updates an existing food item.
 *
 * @apiParam {Number} foodId Food ID.
 *
 * @apiBody {String} name_fi Food name in Finnish.
 * @apiBody {String} name_eng Food name in English.
 * @apiBody {String} [description_fi] Food description in Finnish.
 * @apiBody {String} [description_eng] Food description in English.
 * @apiBody {String} [image_url] Food image URL.
 * @apiBody {Boolean} is_available Availability status.
 * @apiBody {Number} price Food price.
 * @apiBody {Number} category_id Food category ID.
 *
 * @apiSuccess {String} message Success message.
 */

menuRouter
  .route("/food/:foodId")
  .put(param("foodId").isNumeric(), upload.single("image"), updateFoodById);

export default menuRouter;
