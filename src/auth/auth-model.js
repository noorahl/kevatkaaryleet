import promisePool from "../../utils/database.js";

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

const findUserByUsername = async (user) => {
  const sql = `SELECT *
              FROM user
              WHERE username = ?`;

  const value = [user];

  const [rows] = await promisePool.execute(sql, value);

  if (rows.length === 0) {
    return false;
  }

  return rows[0];
};

export { addUser, findUserByUsername };
