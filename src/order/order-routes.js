import express from "express";
import { body, param } from "express-validator";
import {
  postOrder,
  getOrderStatusById,
  getOrdersByUser,
} from "./order-controller.js";

const orderRouter = express.Router();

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

orderRouter
  .route("/user/:userId")
  .get(param("userId").isNumeric(), getOrdersByUser);

orderRouter
  .route("/:id")
  .get(param("id").isNumeric(), getOrderStatusById);

export default orderRouter;
