import { validationResult } from "express-validator";
import {
  createOrder,
  getOrderById,
  listOrdersByUserId,
} from "./order-model.js";

/**
 * Creates a new order (supports both logged-in users and guest orders with userId = null).
 *
 * @param {import("express").Request} req Express request containing order details and items.
 * @param {import("express").Response} res Express response.
 * @param {import("express").NextFunction} next Express next function.
 * @returns {Promise<void>}
 */
const postOrder = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: "Virheelliset tilaustiedot.",
      errors: errors.array(),
    });
  }

  try {
    const {
      userId,
      user_id,
      restaurantId,
      restaurant_id,
      totalPrice,
      total_price,
      deliveryAddress,
      delivery_address,
      address,
      postalCode,
      city,
      customerName,
      phone,
      paymentMethod,
      items,
    } = req.body;

    const resolvedUserId = userId ?? user_id ?? null;
    const resolvedRestaurantId = restaurantId ?? restaurant_id ?? null;
    const resolvedTotalPrice = totalPrice ?? total_price ?? null;
    const formattedAddress =
      deliveryAddress ??
      delivery_address ??
      ([address, [postalCode, city].filter(Boolean).join(" ")]
        .filter(Boolean)
        .join(", ") ||
        null);

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        message: "Ostoskori on tyhjä.",
      });
    }

    const created = await createOrder({
      userId: resolvedUserId,
      restaurantId: resolvedRestaurantId,
      totalPrice: resolvedTotalPrice,
      deliveryAddress: formattedAddress,
      customerName: customerName ?? null,
      address: address ?? null,
      postalCode: postalCode ?? null,
      city: city ?? null,
      phone: phone ?? null,
      paymentMethod: paymentMethod ?? null,
      items,
    });

    res.status(201).json({
      message: "Tilaus vastaanotettu.",
      data: created,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Gets a single order's status and items by order_id (for guest or direct lookup).
 *
 * @param {import("express").Request} req Express request containing order ID in params.
 * @param {import("express").Response} res Express response.
 * @param {import("express").NextFunction} next Express next function.
 * @returns {Promise<void>}
 */
const getOrderStatusById = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: "Virheellinen tilausnumero.",
      errors: errors.array(),
    });
  }

  try {
    const order = await getOrderById(req.params.id);

    if (!order) {
      return res.status(404).json({
        message: "Tilausta ei löytynyt tällä tilausnumerolla.",
      });
    }

    res.json({
      message: "Tilauksen tiedot:",
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Gets order history for a logged-in user by user_id.
 *
 * @param {import("express").Request} req Express request containing user ID in params.
 * @param {import("express").Response} res Express response.
 * @param {import("express").NextFunction} next Express next function.
 * @returns {Promise<void>}
 */
const getOrdersByUser = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: "Virheellinen käyttäjätunnus.",
      errors: errors.array(),
    });
  }

  try {
    const orders = await listOrdersByUserId(req.params.userId);

    res.json({
      message: "Tilaushistoria:",
      data: orders ?? [],
    });
  } catch (error) {
    next(error);
  }
};

export { postOrder, getOrderStatusById, getOrdersByUser };
