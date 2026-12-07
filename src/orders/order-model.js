import promisePool from "../../utils/database.js";

/**
 * Logs an order status entry into Order_History.
 */
const saveOrderToHistory = async (orderId, statusId) => {
  const sql = "INSERT INTO Order_History (order_id, status_id) VALUES (?, ?)";
  const params = [orderId ?? null, statusId ?? null];
  await promisePool.query(sql, params);
};

/**
 * Creates a new order, its items, and logs initial status history
 * only when the user is logged in.
 */
const createOrder = async ({
  userId = null,
  restaurantId,
  totalPrice,
  deliveryAddress,
  firstName,
  lastName,
  email,
  address,
  postalCode,
  city,
  items,
}) => {
  const connection = await promisePool.getConnection();
  try {
    await connection.beginTransaction();

    const safeUserId = userId ?? null;
    const safeRestaurantId = restaurantId ?? null;
    const safeTotalPrice = totalPrice ?? null;
    const safeDeliveryAddress = deliveryAddress ?? null;
    const safeFirstName = firstName ?? null;
    const safeLastName = lastName ?? null;
    const safeEmail = email ?? null;
    const safeAddress = address ?? null;
    const safePostalCode = postalCode ?? null;
    const safeCity = city ?? null;
    const isLoggedIn = safeUserId !== null && safeUserId !== undefined;

    // Insert parent order with status_id = 1 (Odottaa käsittelyä)
    const [orderResult] = await connection.execute(
      `INSERT INTO \`Order\`
       (user_id, restaurant_id, status_id, total_price, delivery_address,
        first_name, last_name, email, address, postal_code, city)
       VALUES (?, ?, 1, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        safeUserId,
        safeRestaurantId,
        safeTotalPrice,
        safeDeliveryAddress,
        safeFirstName,
        safeLastName,
        safeEmail,
        safeAddress,
        safePostalCode,
        safeCity,
      ],
    );
    const orderId = orderResult.insertId;

    // Insert each cart item into Order_Item
    for (const item of items) {
      const foodId = item.food_id ?? item.foodId ?? item.id ?? null;
      const quantity = item.quantity ?? 1;

      await connection.execute(
        `INSERT INTO Order_Item (order_id, food_id, quantity)
         VALUES (?, ?, ?)`,
        [orderId, foodId, quantity],
      );
    }

    // Log initial status in Order_History only if user is logged in
    if (isLoggedIn) {
      await connection.execute(
        `INSERT INTO Order_History (order_id, status_id)
         VALUES (?, 1)`,
        [orderId],
      );
    }

    await connection.commit();
    return {
      order_id: orderId,
      user_id: safeUserId,
      status_id: 1,
      status_fi: "Odottaa käsittelyä",
      first_name: safeFirstName,
      last_name: safeLastName,
      email: safeEmail,
      address: safeAddress,
      postal_code: safePostalCode,
      city: safeCity,
    };
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
};

/**
 * Fetches a single order, its current status, and its ordered items by order_id.
 */
const getOrderById = async (orderId) => {
  const [orderRows] = await promisePool.execute(
    `SELECT o.order_id, o.user_id, o.restaurant_id, o.total_price,
            o.delivery_address, o.first_name, o.last_name, o.email,
            o.address, o.postal_code, o.city, o.created_at,
            os.order_status_id, os.status_fi, os.status_eng
     FROM \`Order\` o
     JOIN Order_Status os ON os.order_status_id = o.status_id
     WHERE o.order_id = ?`,
    [orderId ?? null],
  );

  if (orderRows.length === 0) {
    return null;
  }

  const [itemRows] = await promisePool.execute(
    `SELECT oi.order_item_id, oi.food_id, oi.quantity, f.name_fi, f.name_eng, f.price
     FROM Order_Item oi
     LEFT JOIN Food f ON f.food_id = oi.food_id
     WHERE oi.order_id = ?`,
    [orderId ?? null],
  );

  return {
    ...orderRows[0],
    items: itemRows,
  };
};

/**
 * Fetches all orders for a logged-in user.
 */
const listOrdersByUserId = async (userId) => {
  const [rows] = await promisePool.execute(
    `SELECT o.order_id, o.user_id, o.restaurant_id, o.total_price,
            o.delivery_address, o.first_name, o.last_name, o.email,
            o.address, o.postal_code, o.city, o.created_at,
            os.order_status_id, os.status_fi, os.status_eng
     FROM \`Order\` o
     JOIN Order_Status os ON os.order_status_id = o.status_id
     WHERE o.user_id = ?
     ORDER BY o.created_at DESC`,
    [userId ?? null],
  );
  return rows;
};

/**
 * Updates an order's status and adds a history entry
 * if the order belongs to a registered user.
 *
 * @param {number|string} orderId - The order ID.
 * @param {number|string} statusId - The new status ID.
 * @returns {Promise<void>} Resolves when the update is completed.
 */
const updateOrderStatus = async (orderId, statusId) => {
  const connection = await promisePool.getConnection();
  try {
    await connection.beginTransaction();

    const safeOrderId = orderId ?? null;
    const safeStatusId = statusId ?? null;

    await connection.execute(
      `UPDATE \`Order\`
       SET status_id = ?
       WHERE order_id = ?`,
      [safeStatusId, safeOrderId],
    );

    const [[orderRow]] = await connection.execute(
      `SELECT user_id FROM \`Order\` WHERE order_id = ?`,
      [safeOrderId],
    );

    if (orderRow?.user_id !== null && orderRow?.user_id !== undefined) {
      await connection.execute(
        `INSERT INTO Order_History (order_id, status_id)
         VALUES (?, ?)`,
        [safeOrderId, safeStatusId],
      );
    }

    await connection.commit();
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
};

/**
 * Fetches all orders belonging to a specific restaurant.
 *
 * @param {number|string} restaurantId - The restaurant ID.
 * @returns {Promise<Array>} List of restaurant orders.
 */
const getOrdersByRestaurant = async (restaurantId) => {
  const sql = `
    SELECT
      o.order_id,
      o.user_id,
      o.restaurant_id,
      o.total_price,
      o.delivery_address,
      o.first_name,
      o.last_name,
      o.email,
      o.address,
      o.postal_code,
      o.city,
      o.created_at,
      os.status_eng,
      os.status_fi
    FROM \`Order\` o
    JOIN Order_Status os ON o.status_id = os.order_status_id
    WHERE o.restaurant_id = ?
    ORDER BY o.created_at DESC
  `;
  const [rows] = await promisePool.query(sql, [restaurantId ?? null]);
  return rows;
};

/**
 * Fetches orders for a specific restaurant filtered by status.
 *
 * @param {number|string} restaurantId - The restaurant ID.
 * @param {number|string} statusId - The order status ID.
 * @returns {Promise<Array>} List of matching orders.
 */
const getOrdersByRestaurantAndStatus = async (restaurantId, statusId) => {
  const sql = `
    SELECT
      o.order_id,
      o.user_id,
      o.restaurant_id,
      o.total_price,
      o.delivery_address,
      o.first_name,
      o.last_name,
      o.email,
      o.address,
      o.postal_code,
      o.city,
      o.created_at,
      os.status_eng,
      os.status_fi
    FROM \`Order\` o
    JOIN Order_Status os ON o.status_id = os.order_status_id
    WHERE o.restaurant_id = ? AND o.status_id = ?
    ORDER BY o.created_at DESC
  `;
  const [rows] = await promisePool.query(sql, [
    restaurantId ?? null,
    statusId ?? null,
  ]);
  return rows;
};

export {
  createOrder,
  getOrderById,
  listOrdersByUserId,
  saveOrderToHistory,
  updateOrderStatus,
  getOrdersByRestaurant,
  getOrdersByRestaurantAndStatus,
};
