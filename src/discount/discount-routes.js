import express from "express";
import { param } from "express-validator";
import {
  getDiscountsById,
  deleteDiscountById,
  addDiscountById,
} from "./discount-controller.js";

const discountRouter = express.Router();

/**
 * @api {delete} /discount/:id Delete discount
 * @apiName DeleteDiscountById
 * @apiGroup Discount
 * @apiDescription Deletes a discount by its ID.
 *
 * @apiParam {Number} id Discount ID.
 *
 * @apiSuccess {String} message Discount deleted successfully.
 */

/**
 * @api {post} /discount/:id Add Discount By Id
 * @apiName AddDiscountById
 * @apiGroup Discount
 * @apiDescription Creates a new discount for a restaurant and links it to a food item.
 *
 * @apiParam {Number} id Restaurant ID.
 *
 * @apiBody {String} title Discount title.
 * @apiBody {String} start_date Discount start date and time.
 * @apiBody {String} end_date Discount end date and time.
 * @apiBody {Boolean} is_active Discount status.
 * @apiBody {Number} food_id Food ID.
 * @apiBody {Number} discounted_price Discounted price for the selected food.
 *
 * @apiSuccess {Number} discount_id Created discount ID.
 */

discountRouter
  .route("/:id")
  .get(param("id").isNumeric(), getDiscountsById)
  .delete(param("id").isNumeric(), deleteDiscountById)
  .post(param("id").isNumeric(), addDiscountById);

export default discountRouter;
