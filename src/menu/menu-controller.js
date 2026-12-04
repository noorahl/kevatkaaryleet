import { listFoodsByRestaurant } from "./menu-model.js";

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

    let restrictionCode = null;
    if (req.query.restriction !== undefined) {
      restrictionCode = String(req.query.restriction).trim().toUpperCase();

      const allowedCodes = ["L", "G", "V"];
      if (!allowedCodes.includes(restrictionCode)) {
        return res
          .status(400)
          .json({ message: "Virheellinen ruokavaliokoodi" });
      }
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
 * @param {import("express").Request} req Express request containing the food ID and user ID.
 * @param {import("express").Response} res Express response.
 * @returns {Promise<void>} Resolves after sending the response.
 */
const postLikeFood = async (req, res) => {
  try {
    const foodId = Number(req.params.foodId);
    const userId = Number(req.body.userId);

    if (!Number.isInteger(foodId) || foodId <= 0) {
      return res.status(400).json({ message: "Virheellinen ruoka-ID" });
    }

    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(400).json({ message: "Virheellinen käyttäjä-ID" });
    }

    await likeFoodItem(foodId, userId);

    res.json({ message: "Ruoka lisätty suosikkeihin" });
  } catch (err) {
    console.error("Error liking food item:", err);
    res.status(500).json({ message: "Virhe lisättäessä ruokaa suosikkeihin" });
  }
};

export { getMenuByRestaurant, postLikeFood };
