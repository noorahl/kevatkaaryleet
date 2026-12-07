import promisePool from "../../utils/database.js";

/**
 * Retrieves all order status records from the database.
 *
 * @async
 * @function getAllStatus
 * @returns {Promise<Object[]>} A promise that resolves to an array of order status records.
 * @throws {Error} If the database query fails.
 */
const getAllStatus = async () => {
  const sql = "SELECT * FROM Order_Status";

  const [rows] = await promisePool.query(sql);

  return rows;
};

export { getAllStatus };
