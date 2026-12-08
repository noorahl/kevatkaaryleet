import promisePool from "../../utils/database.js";

/**
 * Update user data in the database.
 *
 * @param {number} userId The ID of the user whose data is to be updated.
 * @param {Object} userData The new data for the user.
 * @returns {Promise<void>} Resolves when the operation is complete.
 * @throws {Error} If the database query fails.
 */
const updateUserData = async (userId, userData) => {
  const sql = `UPDATE User SET ? WHERE user_id = ?`;
  const params = [userData, userId];
  await promisePool.query(sql, params);
};

export { updateUserData };
