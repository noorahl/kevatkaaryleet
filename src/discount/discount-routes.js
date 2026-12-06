import express from "express";
import { param } from "express-validator";
import { getDiscountsById } from "./discount-controller.js";

const discountRouter = express.Router();

discountRouter.route("/:id").get(param("id").isNumeric(), getDiscountsById);

export default discountRouter;
