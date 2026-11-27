import express from "express";
import { getMenuByRestaurant } from "./menu-controller.js";

const menuRouter = express.Router();

// GET /api/menu/:restaurantId
// Esim. /api/menu/1 tai /api/menu/1?restriction=L
menuRouter.get("/:restaurantId", getMenuByRestaurant);

export default menuRouter;
