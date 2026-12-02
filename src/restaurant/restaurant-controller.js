import {
  listAllRestaurants,
  listAllAnnouncements,
  getRestaurant,
  addAnnouncement,
} from "./restaurant-model.js";

/**
 * Get all restaurants.
 *
 * @param {import("express").Request} req Express request.
 * @param {import("express").Response} res Express response.
 * @param {import("express").NextFunction} next Express next function.
 * @returns {Promise<void>}
 */

const getAllRestaurants = async (req, res, next) => {
  try {
    const restaurants = await listAllRestaurants();

    if (restaurants.length === 0) {
      const error = new Error("Ravintoloita ei löytynyt");
      error.status = 404;
      return next(error);
    }

    res.json({
      message: "Ravintolat:",
      data: restaurants,
    });
  } catch (error) {
    next(error);
  }
};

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
 * Get a single restaurant by ID.
 *
 * @param {import("express").Request} req Express request containing restaurant ID.
 * @param {import("express").Response} res Express response.
 * @param {import("express").NextFunction} next Express next function.
 * @returns {Promise<void>}
 */

const getRestaurantById = async (req, res, next) => {
  try {
    const restaurant = await getRestaurant(req.params.id);

    if (!restaurant) {
      const error = new Error("Ravintolaa ei löytynyt");
      error.status = 404;
      return next(error);
    }

    res.json({
      message: "Ravintola:",
      data: restaurant,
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

export {
  getAllRestaurants,
  getAnnouncementsById,
  getRestaurantById,
  addNewAnnouncement,
};
