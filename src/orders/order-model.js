import promisePool from "../../utils/database.js";

const saveOrderToHistory = async (orderId, statusId) => {
  const sql = "INSERT INTO Order_History (order_id, status_id) VALUES (?, ?)";

  const params = [orderId, statusId];

  await promisePool.query(sql, params);
};

const updateOrderStatus = async (orderId, statusId) => {
  const sql = "UPDATE Order_History SET status_id = ? WHERE order_id = ?";

  const params = [statusId, orderId];

  await promisePool.query(sql, params);
};

const getOrdersByRestaurant = async (restaurantId) => {
  const sql = `
    SELECT
      o.order_id,
      o.user_id,
      o.restaurant_id,
      o.total_price,
      o.delivery_address,
      o.created_at,
      os.status_eng,
      os.status_fi
    FROM \`Order\` o
    JOIN Order_Status os ON o.status_id = os.order_status_id
    WHERE o.restaurant_id = ?
    ORDER BY o.created_at DESC
  `;
  const params = [restaurantId];

  const [rows] = await promisePool.query(sql, params);
  return rows;
};

const getOrdersByRestaurantAndStatus = async (restaurantId, statusId) => {
  const sql = `
    SELECT
      o.order_id,
      o.user_id,
      o.restaurant_id,
      o.total_price,
      o.delivery_address,
      o.created_at,
      os.status_eng,
      os.status_fi
    FROM \`Order\` o
    JOIN Order_Status os ON o.status_id = os.order_status_id
    WHERE o.restaurant_id = ? AND o.status_id = ?
    ORDER BY o.created_at DESC
  `;
  const params = [restaurantId, statusId];

  const [rows] = await promisePool.query(sql, params);
  return rows;
};

export {
  saveOrderToHistory,
  getOrdersByRestaurant,
  updateOrderStatus,
  getOrdersByRestaurantAndStatus,
};
