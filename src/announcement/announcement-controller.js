import {
  listAllAnnouncements,
  addAnnouncement,
  removeAnnouncement,
} from "./announcement-model.js";

/**
 * Get announcements by restaurant ID.
 *
 * @param {import("express").Request} req Express request containing restaurant ID.
 * @param {import("express").Response} res Express response.
 * @param {import("express").NextFunction} next Express next function.
 * @returns {Promise<void>}
 */

const getAnnouncementsById = async (req, res, next) => {
  try {
    const announcements = await listAllAnnouncements(req.params.id);

    if (!announcements) {
      const error = new Error("Tiedotteita ei löytynyt");
      error.status = 404;
      return next(error);
    }

    res.json({
      message: "Tiedotteet:",
      data: announcements,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Creates a new announcement for a restaurant.
 *
 * @param {import("express").Request} req Express request containing
 * announcement data and restaurant ID.
 * @param {import("express").Response} res Express response.
 * @param {import("express").NextFunction} next Express next function.
 * @returns {Promise<void>}
 */

const addNewAnnouncement = async (req, res, next) => {
  try {
    const result = await addAnnouncement(req.body, req.params.id);

    if (!result) {
      return res.sendStatus(400);
    }

    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * Deletes an announcement by its ID.
 *
 * @param {import("express").Request} req Express request containing
 * the announcement IDs.
 * @param {import("express").Response} res Express response.
 * @param {import("express").NextFunction} next Express next function.
 * @returns {Promise<void>}
 */

const deleteAnnouncement = async (req, res, next) => {
  try {
    const announcement = await removeAnnouncement(req.params.id);

    if (!announcement) {
      const error = new Error("Tiedotetta ei löytynyt");
      error.status = 404;
      return next(error);
    }

    res.json({
      message: "Tiedote poistettu!",
    });
  } catch (error) {
    next(error);
  }
};

export { getAnnouncementsById, addNewAnnouncement, deleteAnnouncement };
