import { listAllRestaurants, getRestaurant } from "./restaurant-model.js";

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

export { getAllRestaurants, getRestaurantById };
