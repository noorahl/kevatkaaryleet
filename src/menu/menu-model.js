import promisePool from "../../utils/database.js";

/**
 * Fetch foods associated with a restaurant, optionally filtered by restriction.
 *
 * Each returned row includes the food columns and the Finnish and English
 * category names. When a restriction is provided, only foods associated with
 * that restriction are returned.
 *
 * @param {number} restaurantId ID of the restaurant.
 * @param {string|null} [restrictionCode=null] Restriction code, such as `L`,
 *   `G`, or `V`; pass `null` to return foods without restriction filtering.
 * @returns {Promise<Array<Object>>} Matching food rows from the database.
 * @throws {Error} If the database query fails.
 */
const listFoodsByRestaurant = async (restaurantId, restrictionCode = null) => {
  let sql = `
    SELECT DISTINCT
      f.*,
      fc.name_fi AS category_name_fi,
      fc.name_eng AS category_name_eng
    FROM Food f
    INNER JOIN Restaurant_Food rf
      ON f.food_id = rf.food_id
    LEFT JOIN Food_Category fc
      ON f.category_id = fc.category_id
  `;
  const params = [];

  // Join restriction tables only when filtering by a restriction.
  if (restrictionCode !== null) {
    sql += `
      INNER JOIN Food_Restrictions fr
        ON f.food_id = fr.food_id
      INNER JOIN Restrictions r
        ON fr.restriction_id = r.restriction_id
    `;
  }

  sql += " WHERE rf.restaurant_id = ?";
  params.push(restaurantId);

  if (restrictionCode !== null) {
    sql += " AND r.code = ?";
    params.push(restrictionCode);
  }

  sql += " ORDER BY f.category_id, f.food_id";

  const [rows] = await promisePool.query(sql, params);
  return rows;
};

/**
 * Removes a food from a restaurant's menu.
 *
 * @param {number} restaurantId Restaurant ID.
 * @param {number} foodId Food ID.
 * @returns {Promise<boolean>} Returns true if a food was removed,
 * otherwise false.
 */

const removeFoodByRestaurant = async (restaurantId, foodId) => {
  const [result] = await promisePool.execute(
    `DELETE FROM Restaurant_Food
     WHERE restaurant_id = ?
     AND food_id = ?`,
    [restaurantId, foodId],
  );

  if (result.affectedRows === 0) {
    return false;
  }

  return true;
};

export { listFoodsByRestaurant, removeFoodByRestaurant };
