import promisePool from "../../utils/database.js";

export async function listDiscountsByRestaurantId(restaurantId) {
  const [rows] = await promisePool.query(
    `SELECT discount_id, restaurant_id, title, start_date, end_date, is_active
     FROM discounts
     WHERE restaurant_id = ?`,
    [restaurantId],
  );
  return rows;
}
