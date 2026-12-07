import promisePool from "../../utils/database.js";

const getAllStatus = async () => {
  const sql = "SELECT * FROM Order_Status";

  const [rows] = await promisePool.query(sql);

  return rows;
};

export { getAllStatus };
