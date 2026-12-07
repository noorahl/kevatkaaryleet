import {
  listDiscountsByRestaurantId,
  removeDiscount,
  addDiscount,
} from "./discount-model.js";

/**
 * Get discounts by restaurant ID.
 *
 * @param {import("express").Request} req Express request containing restaurant ID.
 * @param {import("express").Response} res Express response.
 * @param {import("express").NextFunction} next Express next function.
 * @returns {Promise<void>}
 */
const getDiscountsById = async (req, res, next) => {
  try {
    const discounts = await listDiscountsByRestaurantId(req.params.id);

    res.json({
      message: "Tarjoukset:",
      data: discounts ?? [],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a discount by ID.
 *
 * @param {import("express").Request} req Express request containing discount ID.
 * @param {import("express").Response} res Express response.
 * @param {import("express").NextFunction} next Express next function.
 * @returns {Promise<void>}
 */

const deleteDiscountById = async (req, res, next) => {
  try {
    const discount = await removeDiscount(req.params.id);

    if (!discount) {
      const error = new Error("Alennusta ei löytynyt");
      error.status = 404;
      return next(error);
    }

    res.json({
      message: "Alennus poistettu!",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Creates a new discount for a restaurant.
 *
 * @param {import("express").Request} req Express request containing
 * discount data and restaurant ID.
 * @param {import("express").Response} res Express response.
 * @param {import("express").NextFunction} next Express next function.
 * @returns {Promise<void>}
 */
const addDiscountById = async (req, res, next) => {
  try {
    const result = await addDiscount(req.body, req.params.id);

    if (!result) {
      return res.sendStatus(400);
    }

    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
};

export { getDiscountsById, deleteDiscountById, addDiscountById };
