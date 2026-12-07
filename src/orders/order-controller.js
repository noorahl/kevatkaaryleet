import { validationResult } from "express-validator";
import {
  createOrder,
  getOrderById,
  listOrdersByUserId,
  saveOrderToHistory,
  updateOrderStatus,
  getOrdersByRestaurant,
  getOrdersByRestaurantAndStatus,
} from "./order-model.js";

/**
 * Creates a new order (supports both logged-in users and guest orders with userId = null).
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
      firstName,
      first_name,
      lastName,
      last_name,
      email,
      phone,
      paymentMethod,
      items,
    } = req.body;

    const toTrimmedString = (value) =>
      typeof value === "string" ? value.trim() : "";

    const resolvedFirstName = toTrimmedString(firstName ?? first_name);
    const resolvedLastName = toTrimmedString(lastName ?? last_name);
    const resolvedAddress = toTrimmedString(address);
    const resolvedPostalCode = toTrimmedString(postalCode);
    const resolvedCity = toTrimmedString(city);
    const resolvedEmail = toTrimmedString(email);

    if (
      !resolvedFirstName ||
      !resolvedLastName ||
      !resolvedAddress ||
      !resolvedPostalCode ||
      !resolvedCity ||
      !resolvedEmail
    ) {
      return res.status(400).json({
        message:
          "Etunimi, sukunimi, osoite, postinumero, postitoimipaikka ja sähköposti ovat pakollisia.",
      });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(resolvedEmail)) {
      return res.status(400).json({
        message: "Sähköpostiosoite on virheellinen.",
      });
    }

    const resolvedUserId = userId ?? user_id ?? null;
    const resolvedRestaurantId = restaurantId ?? restaurant_id ?? null;
    const resolvedTotalPrice = totalPrice ?? total_price ?? null;
    const formattedAddress =
      deliveryAddress ??
      delivery_address ??
      ([
        resolvedAddress,
        [resolvedPostalCode, resolvedCity].filter(Boolean).join(" "),
      ]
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
      firstName: resolvedFirstName,
      lastName: resolvedLastName,
      email: resolvedEmail,
      address: resolvedAddress,
      postalCode: resolvedPostalCode,
      city: resolvedCity,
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
    const orderId = req.params.id ?? req.params.orderId;
    const order = await getOrderById(orderId);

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

/**
 * Logs an order status entry into Order_History.
 */
const postToOrderHistory = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: "Virheelliset historiatiedot.",
      errors: errors.array(),
    });
  }

  try {
    const orderId = req.params.orderId ?? req.params.id;
    const statusId = req.body?.statusId ?? req.body?.status_id;

    await saveOrderToHistory(orderId, statusId);

    res.status(201).json({
      message: "Order saved successfully!",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Updates an order's status and logs the change to Order_History.
 */
const putOrderStatus = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: "Virheelliset tilan päivitystiedot.",
      errors: errors.array(),
    });
  }

  try {
    const orderId = req.params.orderId ?? req.params.id;
    const statusId = req.body?.statusId ?? req.body?.status_id;

    await updateOrderStatus(orderId, statusId);

    res.status(200).json({
      message: "Order updated successfully!",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Fetches restaurant orders, optionally filtered by statusId.
 */
const getOrdersByStatus = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: "Virheelliset hakuparametrit.",
      errors: errors.array(),
    });
  }

  try {
    const restaurantId = req.params.restaurantId ?? req.query.restaurantId;
    const statusId = req.params.statusId ?? req.query.statusId;

    const orders =
      statusId != null && statusId !== ""
        ? await getOrdersByRestaurantAndStatus(restaurantId, statusId)
        : await getOrdersByRestaurant(restaurantId);

    res.json({
      message: "Tilaukset:",
      data: orders ?? [],
    });
  } catch (error) {
    next(error);
  }
};

export {
  postOrder,
  getOrderStatusById,
  getOrdersByUser,
  postToOrderHistory,
  putOrderStatus,
  getOrdersByStatus,
};
