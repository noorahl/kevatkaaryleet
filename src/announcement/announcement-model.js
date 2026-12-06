import promisePool from "../../utils/database.js";

/**
 * Gets all announcements for a restaurant, newest first.
 *
 * @param {number} id Restaurant's ID.
 * @returns {Promise<Array<Object>|boolean>} Array of announcements or false if none are found.
 */
const listAllAnnouncements = async (id) => {
  const [rows] = await promisePool.execute(
    "SELECT * FROM Announcement WHERE restaurant_id = ? ORDER BY announcement_id DESC",
    [id],
  );
  if (rows.length === 0) {
    return false;
  }
  return rows;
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

/**
 * Deletes an announcement by its ID.
 *
 * @param {number} id Announcement ID.
 * @returns {Promise<boolean>} Returns true if the announcement was deleted,
 * false if no matching announcement was found.
 */
const removeAnnouncement = async (id) => {
  const [result] = await promisePool.execute(
    "DELETE FROM Announcement WHERE announcement_id = ?",
    [id],
  );

  if (result.affectedRows === 0) {
    return false;
  }

  return true;
};

export { listAllAnnouncements, addAnnouncement, removeAnnouncement };
