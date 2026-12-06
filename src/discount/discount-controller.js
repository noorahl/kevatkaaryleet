import { listDiscountsByRestaurantId } from "./discount-model.js";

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

export { getDiscountsById };
