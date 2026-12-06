import express from "express";

import { postToOrderHistory, putOrderStatus } from "./order-controller.js";

const orderRouter = express.Router();

orderRouter.route("/toHistory/:orderId").post(postToOrderHistory);

orderRouter.route("/updateStatus/:orderId").put(putOrderStatus);

export default orderRouter;
