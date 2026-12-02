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
 * Gets all announcements for a restaurant.
 *
 * @param {number} id Restaurant's ID.
 * @returns {Promise<Array<Object>|boolean>} Array of announcements or false if none are found.
 */

const listAllAnnouncements = async (id) => {
  const [rows] = await promisePool.execute(
    "SELECT * FROM Announcement WHERE restaurant_id = ?",
    [id],
  );
  if (rows.length === 0) {
    return false;
  }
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
 * Adds a new announcement to a restaurant.
 *
 * @param {Object} announcement Announcement data.
 * @param {string} announcement.title Announcement title.
 * @param {string} announcement.content Announcement content.
 * @param {number} id Restaurant ID.
 * @returns {Promise<{Announcement: number}|boolean>}
 */

const addAnnouncement = async (announcement, id) => {
  const { title, content } = announcement;
  const sql = `INSERT INTO Announcement (title, content, restaurant_id)
               VALUES (?, ?, ?)`;
  const params = [title, content, id];
  const [result] = await promisePool.execute(sql, params);
  console.log("insert query result", result);
  if (result.affectedRows === 0) {
    return false;
  }
  return { Announcement: result.insertId };
};

export {
  listAllRestaurants,
  listAllAnnouncements,
  getRestaurant,
  addAnnouncement,
};
