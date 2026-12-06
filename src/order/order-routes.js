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

const orderRouter = express.Router();

// Checkout
orderRouter
  .route("/")
  .post(
    body("restaurantId").optional().isNumeric(),
    body("restaurant_id").optional().isNumeric(),
    body("totalPrice").optional().isFloat({ min: 0 }),
    body("total_price").optional().isFloat({ min: 0 }),
    body("deliveryAddress").optional().isString().trim().notEmpty(),
    body("delivery_address").optional().isString().trim().notEmpty(),
    body("items").isArray({ min: 1 }),
    postOrder,
  );

// Specific static-prefix routes BEFORE /:id
orderRouter
  .route("/user/:userId")
  .get(param("userId").isNumeric(), getOrdersByUser);

orderRouter
  .route("/restaurant/:restaurantId/status/:statusId")
  .get(
    param("restaurantId").isNumeric(),
    param("statusId").isNumeric(),
    getOrdersByStatus,
  );

orderRouter
  .route("/restaurant/:restaurantId")
  .get(
    param("restaurantId").isNumeric(),
    query("statusId").optional().isNumeric(),
    getOrdersByStatus,
  );


orderRouter
  .route("/toHistory/:orderId")
  .post(
    param("orderId").isNumeric(),
    body("statusId").optional().isNumeric(),
    body("status_id").optional().isNumeric(),
    postToOrderHistory,
  );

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
