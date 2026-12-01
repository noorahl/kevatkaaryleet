import promisePool from "../../../utils/database.js";

/**
 * Adds a new user to the database.
 *
 * @param {Object} user User information containing username, email and password.
 * @returns {Promise<{user_id: number}|Boolean>} New user's ID or false if insertion fails.
 */
const addUser = async (user) => {
  const { username, email, password } = user;

  const sql =
    "INSERT INTO user (username, email, password_hash) VALUES (?, ?, ?)";

  const values = [username, email, password];

  const [rows] = await promisePool.execute(sql, values);

  console.log("rows", rows);

  if (rows.affectedRows === 0) {
    return false;
  }

  return { user_id: rows.insertId };
};

/**
 * Finds user by username.
 *
 * @param {String} username The user's username you want to find.
 * @returns {Promise<Object|false>} User object or false if insertion fails.
 */
const findUserByUsername = async (user) => {
  const sql = `SELECT * FROM user WHERE username = ?`;

  const value = [user];

  const [rows] = await promisePool.execute(sql, value);

  if (rows.length === 0) {
    return false;
  }

  return rows[0];
};

/**
 *
 * @param {String} username User's username.
 * @returns {Promise<boolean>} Whether the username exists.
 */
const checkIfUsernameExists = async (username) => {
  const sql = `SELECT * FROM user WHERE username = ?`;

  const value = [username];

  const [rows] = await promisePool.execute(sql, value);

  if (rows.length === 0) {
    return false;
  }

  return true;
};

/**
 * Fetches user data by user ID.
 *
 * @param {number} userId The user's ID from JWT.
 * @returns {Promise<Object|false>} User object or false if insertion fails.
 */
const findUserById = async (userId) => {
  const sql = `SELECT * FROM user WHERE user_id = ?`;

  const value = [userId];

  const [rows] = await promisePool.execute(sql, value);

  if (rows.length === 0) {
    return false;
  }

  return rows[0];
};

export { addUser, findUserByUsername, checkIfUsernameExists, findUserById };
