import promisePool from "../../utils/database.js";

// Hakee tietyn ravintolan ruokalistan, valinnaisesti ruokavaliolla suodatettuna.
const listFoodsByRestaurant = async (restaurantId, restrictionCode = null) => {
  let sql = `
    SELECT DISTINCT
      f.*,
      fc.name_fi AS category_name_fi,
      fc.name_eng AS category_name_eng
    FROM Food f
    INNER JOIN Restaurant_Food rf
      ON f.food_id = rf.food_id
    LEFT JOIN Food_Category fc
      ON f.category_id = fc.category_id
  `;
  const params = [];

  // Liitetään ruokavaliotaulut vain, jos käyttäjä käyttää filttereitä(esim. ?restriction=L)
  if (restrictionCode !== null) {
    sql += `
      INNER JOIN Food_Restrictions fr
        ON f.food_id = fr.food_id
      INNER JOIN Restrictions r
        ON fr.restriction_id = r.restriction_id
    `;
  }

  sql += " WHERE rf.restaurant_id = ?";
  params.push(restaurantId);

  if (restrictionCode !== null) {
    sql += " AND r.code = ?";
    params.push(restrictionCode);
  }

  sql += " ORDER BY f.category_id, f.food_id";

  const [rows] = await promisePool.query(sql, params);
  return rows;
};

export { listFoodsByRestaurant };
