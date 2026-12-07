import express from "express";
import { body, param, query } from "express-validator";
import {
  postOrder,
  getOrderStatusById,
  getOrdersByUser,
  postToOrderHistory,
  putOrderStatus,
  getOrdersByStatus,
} from "./order-controller.js";
import { authenticateTokenOptional } from "../middlewares/authentication.js";

const orderRouter = express.Router();

// Checkout
orderRouter
  .route("/")
  .post(
    authenticateTokenOptional,
    body("restaurantId").optional().isNumeric(),
    body("restaurant_id").optional().isNumeric(),
    body("totalPrice").optional().isFloat({ min: 0 }),
    body("total_price").optional().isFloat({ min: 0 }),
    body("deliveryAddress").optional().isString().trim().notEmpty(),
    body("delivery_address").optional().isString().trim().notEmpty(),
    body("firstName").optional().isString().trim().notEmpty(),
    body("first_name").optional().isString().trim().notEmpty(),
    body("lastName").optional().isString().trim().notEmpty(),
    body("last_name").optional().isString().trim().notEmpty(),
    body("address").optional().isString().trim().notEmpty(),
    body("postalCode").optional().isString().trim().notEmpty(),
    body("city").optional().isString().trim().notEmpty(),
    body("email").optional().isEmail(),
    body("items").isArray({ min: 1 }),
    postOrder,
  );

// Specific static-prefix routes BEFORE /:id
orderRouter
  .route("/user/:userId")
  .get(param("userId").isNumeric(), getOrdersByUser);

/**
 * @api {get} /api/v1/order/restaurant/:restaurantId/status/:statusId Get Orders By Status
 * @apiName getOrdersByStatus
 * @apiGroup Order
 * @apiDescription Retrieves orders for a restaurant filtered by status.
 *
 * @apiParam {Number} restaurantId Restaurant ID.
 * @apiParam {Number} statusId Order status ID.
 */
orderRouter
  .route("/restaurant/:restaurantId/status/:statusId")
  .get(
    param("restaurantId").isNumeric(),
    param("statusId").isNumeric(),
    getOrdersByStatus,
  );

/**
 * @api {get} /api/v1/order/restaurant/:restaurantId Get Orders By Restaurant
 * @apiName getOrdersByRestaurant
 * @apiGroup Order
 * @apiDescription Retrieves all orders for a restaurant, optionally filtered by status.
 *
 * @apiParam {Number} restaurantId Restaurant ID.
 * @apiQuery {Number} [statusId] Order status ID.
 */
orderRouter
  .route("/restaurant/:restaurantId")
  .get(
    param("restaurantId").isNumeric(),
    query("statusId").optional().isNumeric(),
    getOrdersByStatus,
  );

/**
 * @api {post} /api/v1/order/toHistory/:orderId Add Order To History
 * @apiName postToOrderHistory
 * @apiGroup Order
 * @apiDescription Adds an order status entry to the order history.
 *
 * @apiParam {Number} orderId Order ID.
 *
 * @apiBody {Number} [statusId] Order status ID.
 * @apiBody {Number} [status_id] Order status ID.
 */
orderRouter
  .route("/toHistory/:orderId")
  .post(
    param("orderId").isNumeric(),
    body("statusId").optional().isNumeric(),
    body("status_id").optional().isNumeric(),
    postToOrderHistory,
  );

/**
 * @api {put} /api/v1/order/updateStatus/:orderId Update Order Status
 * @apiName putOrderStatus
 * @apiGroup Order
 * @apiDescription Updates the status of an existing order.
 *
 * @apiParam {Number} orderId Order ID.
 *
 * @apiBody {Number} [statusId] New order status ID.
 * @apiBody {Number} [status_id] New order status ID.
 */
orderRouter
  .route("/updateStatus/:orderId")
  .put(
    param("orderId").isNumeric(),
    body("statusId").optional().isNumeric(),
    body("status_id").optional().isNumeric(),
    putOrderStatus,
  );

// Single order lookup
orderRouter.route("/:id").get(param("id").isNumeric(), getOrderStatusById);

export default orderRouter;
