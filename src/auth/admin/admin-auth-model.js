import promisePool from "../../../utils/database.js";

/**
 * Finds admin by username.
 *
 * @param {String} username The admin's username you want to find.
 * @returns {Promise<Object|false>} Admin object or false if insertion fails.
 */
const findAdminByUsername = async (username) => {
  const sql = `SELECT * FROM admin WHERE username = ?`;

  const value = [username];

  const [rows] = await promisePool.execute(sql, value);

  if (rows.length === 0) {
    return false;
  }

  return rows[0];
};

/**
 * Fetches admin data by admin ID.
 *
 * @param {number} adminId The admin's ID from JWT.
 * @returns {Promise<Object|false>} Admin object or false if insertion fails.
 */
const findAdminById = async (adminId) => {
  const sql = `SELECT * FROM admin WHERE admin_id = ?`;

  const value = [adminId];

  const [rows] = await promisePool.execute(sql, value);

  if (rows.length === 0) {
    return false;
  }

  return rows[0];
};

export { findAdminByUsername, findAdminById };
