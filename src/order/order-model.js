import promisePool from "../../utils/database.js";

/**
 * Creates a new order, its items, and its initial status history entry.
 */
const createOrder = async ({
  userId = null,
  restaurantId,
  totalPrice,
  deliveryAddress,
  items,
}) => {
  const connection = await promisePool.getConnection();
  try {
    await connection.beginTransaction();

    // Insert parent order with status_id = 1 (Odottaa käsittelyä)
    const [orderResult] = await connection.execute(
      `INSERT INTO \`order\` (user_id, restaurant_id, status_id, total_price, delivery_address)
       VALUES (?, ?, 1, ?, ?)`,
      [userId, restaurantId, totalPrice, deliveryAddress],
    );
    const orderId = orderResult.insertId;

    // Insert each cart item into order_item
    for (const item of items) {
      await connection.execute(
        `INSERT INTO order_item (order_id, food_id, quantity)
         VALUES (?, ?, ?)`,
        [orderId, item.food_id ?? item.id, item.quantity],
      );
    }

    // Log initial status in order_history
    await connection.execute(
      `INSERT INTO order_history (order_id, status_id)
       VALUES (?, 1)`,
      [orderId],
    );

    await connection.commit();
    return { order_id: orderId, status_id: 1, status_fi: "Odottaa käsittelyä" };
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
            o.delivery_address, o.created_at,
            os.order_status_id, os.status_fi, os.status_eng
     FROM \`order\` o
     JOIN order_status os ON os.order_status_id = o.status_id
     WHERE o.order_id = ?`,
    [orderId],
  );

  if (orderRows.length === 0) {
    return null;
  }

  const [itemRows] = await promisePool.execute(
    `SELECT oi.order_item_id, oi.food_id, oi.quantity, f.name_fi, f.name_eng, f.price
     FROM order_item oi
     LEFT JOIN food f ON f.food_id = oi.food_id
     WHERE oi.order_id = ?`,
    [orderId],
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
    `SELECT o.order_id, o.restaurant_id, o.total_price, o.delivery_address, o.created_at,
            os.order_status_id, os.status_fi, os.status_eng
     FROM \`order\` o
     JOIN order_status os ON os.order_status_id = o.status_id
     WHERE o.user_id = ?
     ORDER BY o.created_at DESC`,
    [userId],
  );
  return rows;
};

export { createOrder, getOrderById, listOrdersByUserId };
