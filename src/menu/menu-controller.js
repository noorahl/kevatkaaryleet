import {
  listFoodsByRestaurant,
  likeFoodItem,
  listFavoriteFoods,
  unlikeFoodItem,
  removeFoodByRestaurant,
  updateFood,
  addFood,
} from "./menu-model.js";

const getAuthenticatedUserId = (res) => {
  const userId = res.locals.user?.user_id;
  return Number.isInteger(userId) && userId > 0 ? userId : null;
};

/**
 * Get a restaurant's menu, optionally filtered by dietary restriction.
 *
 * Validates the restaurant ID and restriction query parameter before querying
 * the menu model. Sends a JSON response with the matching foods or an error.
 *
 * @param {import("express").Request} req Express request containing
 *   `restaurantId` and an optional `restriction` query parameter.
 * @param {import("express").Response} res Express response.
 * @returns {Promise<void>} Resolves after sending the response.
 */
const getMenuByRestaurant = async (req, res) => {
  try {
    const restaurantId = Number(req.params.restaurantId);

    if (!Number.isInteger(restaurantId) || restaurantId <= 0) {
      return res.status(400).json({ message: "Virheellinen ravintolan ID" });
    }

    const rawRestriction =
      req.query.restriction !== undefined
        ? String(req.query.restriction).trim().toUpperCase()
        : "";
    const restrictionCode = rawRestriction || null;

    if (
      restrictionCode !== null &&
      !["L", "G", "V"].includes(restrictionCode)
    ) {
      return res.status(400).json({ message: "Virheellinen ruokavaliokoodi" });
    }

    const foods = await listFoodsByRestaurant(restaurantId, restrictionCode);

    if (!foods || foods.length === 0) {
      return res
        .status(404)
        .json({ message: "Ravintolalle ei löytynyt ruokia" });
    }

    res.json({
      message: "Ravintolan ruokalista",
      data: foods,
    });
  } catch (err) {
    console.error("Error fetching restaurant menu:", err);
    res.status(500).json({ message: "Virhe haettaessa ruokalistaa" });
  }
};

/**
 * Add a food item to a user's list of favorite foods.
 *
 * @param {import("express").Request} req Express request containing the food ID.
 * @param {import("express").Response} res Express response.
 * @param {import("express").NextFunction} next Express next function.
 * @returns {Promise<void>} Resolves after sending the response or forwarding an error.
 */
const postLikeFood = async (req, res, next) => {
  try {
    const foodId = Number(req.params.foodId);
    const userId = getAuthenticatedUserId(res);

    if (!Number.isInteger(foodId) || foodId <= 0) {
      return res.status(400).json({ message: "Virheellinen ruoka-ID" });
    }
    if (userId === null) {
      return res.status(403).json({ message: "Kirjaudu käyttäjätilillä." });
    }

    await likeFoodItem(foodId, userId);

    res.status(201).json({ message: "Ruoka lisätty suosikkeihin" });
  } catch (error) {
    next(error);
  }
};

/**
 * Gets the authenticated user's favorite foods.
 *
 * @param {import("express").Request} req Express request.
 * @param {import("express").Response} res Express response.
 * @param {import("express").NextFunction} next Express next function.
 * @returns {Promise<void>} Resolves after sending the response or forwarding an error.
 */
const getFavoriteFoods = async (req, res, next) => {
  try {
    const userId = getAuthenticatedUserId(res);
    if (userId === null) {
      return res.status(403).json({ message: "Kirjaudu käyttäjätilillä." });
    }

    const foods = await listFavoriteFoods(userId);
    res.json({ message: "Suosikkiruoat", data: foods });
  } catch (error) {
    next(error);
  }
};

/**
 * Removes a food from the authenticated user's favorites.
 *
 * @param {import("express").Request} req Express request containing the food ID.
 * @param {import("express").Response} res Express response.
 * @param {import("express").NextFunction} next Express next function.
 * @returns {Promise<void>} Resolves after sending the response or forwarding an error.
 */
const deleteFavoriteFood = async (req, res, next) => {
  try {
    const foodId = Number(req.params.foodId);
    const userId = getAuthenticatedUserId(res);

    if (!Number.isInteger(foodId) || foodId <= 0) {
      return res.status(400).json({ message: "Virheellinen ruoka-ID" });
    }
    if (userId === null) {
      return res.status(403).json({ message: "Kirjaudu käyttäjätilillä." });
    }

    await unlikeFoodItem(foodId, userId);
    res.json({ message: "Ruoka poistettu suosikeista" });
  } catch (error) {
    next(error);
  }
};

/**
 * Removes a food from a restaurant's menu.
 *
 * @param {import("express").Request} req Express request containing
 * restaurantId and foodId.
 * @param {import("express").Response} res Express response.
 * @param {import("express").NextFunction} next Express next function.
 * @returns {Promise<void>} Resolves after sending the response.
 */
const removeFoodFromRestaurantById = async (req, res, next) => {
  try {
    const food = await removeFoodByRestaurant(
      req.params.restaurantId,
      req.params.foodId,
    );

    if (!food) {
      const error = new Error("Ruokaa ei löytynyt ravintolan valikoimasta");
      error.status = 404;
      return next(error);
    }

    res.json({
      message: "Ruoka poistettu!",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Updates food by ID.
 *
 * @param {import("express").Request} req Express request containing
 * foodId and updated food data.
 * @param {import("express").Response} res Express response.
 * @param {import("express").NextFunction} next Express next function.
 * @returns {Promise<void>} Resolves after sending the response.
 */
const updateFoodById = async (req, res, next) => {
  try {
    const foodData = {
      ...req.body,
      image_url: req.file ? "/images/" + req.file.filename : req.body.image_url,
    };

    const food = await updateFood(req.params.foodId, foodData);

    if (!food) {
      const error = new Error("Ruokaa ei löytynyt");
      error.status = 404;
      return next(error);
    }

    res.json({
      message: "Ruoka päivitetty!",
    });
  } catch (error) {
    console.error(error);
    next(error);
  }
};

/**
 * Creates a new food item for a restaurant.
 *
 * @param {import("express").Request} req Express request containing
 * restaurantId, food data and image file.
 * @param {import("express").Response} res Express response.
 * @param {import("express").NextFunction} next Express next function.
 * @returns {Promise<void>} Resolves after sending a response.
 */

const addFoodByRestaurant = async (req, res, next) => {
  try {
    const foodData = {
      ...req.body,
      image_url: req.file ? "/images/" + req.file.filename : null,
    };

    const food = await addFood(req.params.restaurantId, foodData);

    if (!food) {
      return res.sendStatus(400);
    }

    res.status(201).json(food);
  } catch (error) {
    next(error);
  }
};

export {
  getMenuByRestaurant,
  postLikeFood,
  getFavoriteFoods,
  deleteFavoriteFood,
  removeFoodFromRestaurantById,
  updateFoodById,
  addFoodByRestaurant,
};
