import promisePool from "../../utils/database.js";

// Hakee ravintoloiden yhteystiedot tietokannasta ja palauttaa rivit.

const listAllRestaurants = async () => {
  const [rows] = await promisePool.query("SELECT * FROM Restaurant");
  return rows;
};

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

export { listAllRestaurants, listAllAnnouncements };
