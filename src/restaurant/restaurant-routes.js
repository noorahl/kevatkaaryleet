import express from "express";
import {
  getAllRestaurants,
  getAnnouncementsById,
} from "./restaurant-controller.js";

import { body, param } from "express-validator";

const restaurantRouter = express.Router();

restaurantRouter.route("/").get(getAllRestaurants);

restaurantRouter
  .route("/:id")
  .get(param("id").isNumeric(), getAnnouncementsById);

export default restaurantRouter;
