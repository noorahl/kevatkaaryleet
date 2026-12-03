import promisePool from "../../utils/database.js";

/**
 * Gets all restaurants from the database.
 *
 * @returns {Promise<Array<Object>>} An array containing all restaurant objects.
 */

const listAllRestaurants = async () => {
  const [rows] = await promisePool.query("SELECT * FROM Restaurant");
  return rows;
};

/**
 * Gets a single restaurant by ID.
 *
 * @param {number} id Restaurant's ID.
 * @returns {Promise<Object|boolean>} Restaurant object or false if none are found.
 */

const getRestaurant = async (id) => {
  const [rows] = await promisePool.execute(
    "SELECT * FROM Restaurant WHERE restaurant_id = ?",
    [id],
  );
  if (rows.length === 0) {
    return false;
  }
  return rows[0];
};

/**
 * Updates a restaurant by ID.
 *
 * @param {number} id Restaurant's ID.
 * @param {Object} restaurant Object containing restaurant fields to update.
 * @returns {Promise<boolean>} True if the restaurant was updated,
 * false if no restaurant was found with the given ID.
 */

const updateRestaurant = async (id, restaurant) => {
  const sql = promisePool.format(
    "UPDATE Restaurant SET ? WHERE restaurant_id = ?",
    [restaurant, id],
  );

  const rows = await promisePool.execute(sql);

  if (rows[0].affectedRows === 0) {
    return false;
  }
  return true;
};
export { listAllRestaurants, getRestaurant, updateRestaurant };
