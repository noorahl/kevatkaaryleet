import express from "express";
import {
  getAnnouncementsById,
  addNewAnnouncement,
  deleteAnnouncement,
} from "./announcement-controller.js";

import { body, param } from "express-validator";

const announcementRouter = express.Router();

/**
 * @api {get} /announcement/:id Request announcements by restaurant ID
 * @apiName GetAnnouncementsById
 * @apiGroup Announcement
 * @apiDescription Retrieves all announcements associated with restaurant ID.
 *
 * @apiParam {Number} id Restaurant's ID.
 *
 * @apiSuccess {Object[]} announcements List of announcements for the restaurant.
 */

/**
 * @api {post} /announcement/:id Create announcement
 * @apiName AddAnnouncement
 * @apiGroup Announcement
 *
 * @apiParam {Number} id Restaurant ID.
 *
 * @apiBody {String} title Announcement title.
 * @apiBody {String} content Announcement content.
 *
 * @apiSuccess {Number} announcementId Created announcement ID.
 */

/**
 * @api {delete} /announcement/:id Delete announcement
 * @apiName DeleteAnnouncement
 * @apiGroup Announcement
 * @apiDescription Deletes an announcement by its ID.
 *
 * @apiParam {Number} id Announcement ID.
 * @apiSuccess {String} message Announcement deleted successfully.
 */

announcementRouter
  .route("/:id")
  .get(param("id").isNumeric(), getAnnouncementsById)
  .post(
    param("id").isNumeric(),
    body("title").notEmpty(),
    body("content").notEmpty(),
    addNewAnnouncement,
  )
  .delete(param("id").isNumeric(), deleteAnnouncement);

export default announcementRouter;
