import express from "express";

import { postToOrderHistory } from "./order-controller";

const orderRouter = express.Router();

orderRouter.route("/toHistory/:orderId").post(postToOrderHistory);

export default orderRouter;
