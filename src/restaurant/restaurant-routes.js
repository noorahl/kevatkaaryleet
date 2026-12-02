import express from "express";
import {
  getAllRestaurants,
  getAnnouncementsById,
  getRestaurantById,
  addNewAnnouncement,
} from "./restaurant-controller.js";

import { body, param } from "express-validator";

const restaurantRouter = express.Router();

/**
 * @api {get} / Request all restaurants
 * @apiName GetAllRestaurants
 * @apiGroup Restaurants
 * @apiDescription Retrieves a list of all available restaurants.
 *
 * @apiSuccess {Object[]} restaurants List of restaurants.
 */

restaurantRouter.route("/").get(getAllRestaurants);

/**
 * @api {get} /:id Request restaurant by ID
 * @apiName GetRestaurantById
 * @apiGroup Restaurants
 * @apiDescription Retrieves details of a specific restaurant using its ID.
 *
 * @apiParam {Number} id Restaurant's ID.
 *
 * @apiSuccess {object} restaurant Restaurant information.
 */

restaurantRouter.route("/:id").get(param("id").isNumeric(), getRestaurantById);

/**
 * @api {get} /announcement/:id Request announcements by restaurant ID
 * @apiName GetAnnouncementsById
 * @apiGroup Restaurants
 * @apiDescription Retrieves all announcements associated with restaurant ID.
 *
 * @apiParam {Number} id Restaurant's ID.
 *
 * @apiSuccess {Object[]} announcements List of announcements for the restaurant.
 */

/**
 * @api {post} /announcement/:id Create announcement
 * @apiName AddAnnouncement
 * @apiGroup Restaurants
 *
 * @apiParam {Number} id Restaurant ID.
 *
 * @apiBody {String} title Announcement title.
 * @apiBody {String} content Announcement content.
 *
 * @apiSuccess {Number} announcementId Created announcement ID.
 */

restaurantRouter
  .route("/announcement/:id")
  .get(param("id").isNumeric(), getAnnouncementsById)
  .post(
    param("id").isNumeric(),
    body("title").notEmpty(),
    body("content").notEmpty(),
    addNewAnnouncement,
  );

export default restaurantRouter;
