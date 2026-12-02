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
 * Gets a single restaurant's announcement by ID.
 *
 * @param {number} id Restaurant's ID.
 * @returns {Promise<Object|boolean>} Announcement object or false if none are found.
 */

const listAllAnnouncements = async (id) => {
  const [rows] = await promisePool.execute(
    "SELECT * FROM Announcement WHERE restaurant_id = ?",
    [id],
  );
  if (rows.length === 0) {
    return false;
  }
  return rows[0];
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

export { listAllRestaurants, listAllAnnouncements, getRestaurant };
