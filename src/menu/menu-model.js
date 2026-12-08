import promisePool from "../../utils/database.js";

/**
 * Fetch foods associated with a restaurant, optionally filtered by restriction.
 *
 * Each returned row includes the food columns, Finnish and English category
 * names, and an array of restriction codes (e.g. ["L", "G", "V"]). When a
 * restriction is provided, only foods associated with that restriction are
 * returned.
 *
 * @param {number} restaurantId ID of the restaurant.
 * @param {string|null} [restrictionCode=null] Restriction code, such as `L`,
 *   `G`, or `V`; pass `null` to return foods without restriction filtering.
 * @returns {Promise<Array<Object>>} Matching food rows from the database.
 * @throws {Error} If the database query fails.
 */
const listFoodsByRestaurant = async (restaurantId, restrictionCode = null) => {
  const params = [restaurantId];
  let havingClause = "";

  if (restrictionCode !== null) {
    havingClause = "HAVING FIND_IN_SET(?, restrictions) > 0";
    params.push(restrictionCode);
  }

  const sql = `
    SELECT
      f.*,
      fc.name_fi AS category_name_fi,
      fc.name_eng AS category_name_eng,
      GROUP_CONCAT(DISTINCT r.code ORDER BY r.restriction_id SEPARATOR ',') AS restrictions,
      MIN(fd.discounted_price) AS discounted_price,
      MIN(d.title) AS discount_title
    FROM Food f
    INNER JOIN Restaurant_Food rf
      ON f.food_id = rf.food_id
    LEFT JOIN Food_Category fc
      ON f.category_id = fc.category_id
    LEFT JOIN Food_Restrictions fr
      ON f.food_id = fr.food_id
    LEFT JOIN Restrictions r
      ON fr.restriction_id = r.restriction_id
    LEFT JOIN Food_Discounts fd
      ON f.food_id = fd.food_id
    LEFT JOIN Discounts d
      ON d.discount_id = fd.discount_id
      AND d.restaurant_id = rf.restaurant_id
      AND d.is_active = TRUE
      AND d.start_date <= NOW()
      AND d.end_date >= NOW()
    WHERE rf.restaurant_id = ?
    GROUP BY
      f.food_id,
      fc.name_fi,
      fc.name_eng
    ${havingClause}
    ORDER BY f.category_id, f.food_id
  `;

  const [rows] = await promisePool.query(sql, params);

  return rows.map((row) => {
    const originalPrice = Number(row.price);
    const discountedPrice =
      row.discounted_price === null ? null : Number(row.discounted_price);
    const isDiscounted = discountedPrice !== null;
    const discountPercentage =
      isDiscounted && originalPrice > 0
        ? Math.round((1 - discountedPrice / originalPrice) * 100)
        : null;

    return {
      ...row,
      price: isDiscounted ? discountedPrice : originalPrice,
      original_price: originalPrice,
      discounted_price: discountedPrice,
      effective_price: isDiscounted ? discountedPrice : originalPrice,
      is_discounted: isDiscounted,
      discount_title: row.discount_title ?? null,
      discount_badge: isDiscounted
        ? row.discount_title
          ? `Alennus - ${row.discount_title}`
          : "Alennettu"
        : null,
      discount_percentage: discountPercentage,
      restrictions: row.restrictions ? row.restrictions.split(",") : [],
    };
  });
};

/**
 * Add a food item to a user's list of favorite foods.
 *
 * @param {number} foodId The ID of the food item to be liked.
 * @param {number} userId The ID of the user who is liking the food item.
 * @returns {Promise<void>} Resolves when the operation is complete.
 * @throws {Error} If the database query fails.
 */
const likeFoodItem = async (foodId, userId) => {
  const sql = `INSERT INTO User_favourite_Food (user_id, food_id) VALUES (?, ?)`;
  const params = [userId, foodId];
  await promisePool.query(sql, params);
};

/**
 * Fetch a user's favorite foods.
 *
 * @param {number} userId ID of the user whose favorites are requested.
 * @returns {Promise<Array<Object>>} Favorite food rows.
 */
const listFavoriteFoods = async (userId) => {
  const [rows] = await promisePool.execute(
    `SELECT f.food_id, f.name_fi, f.name_eng, f.description_fi,
            f.description_eng, f.price, f.image_url, f.category_id,
            fd.discounted_price, d.title AS discount_title
     FROM User_favourite_Food uff
     JOIN Food f ON f.food_id = uff.food_id
     LEFT JOIN Food_Discounts fd
       ON fd.food_id = f.food_id
     LEFT JOIN Discounts d
       ON d.discount_id = fd.discount_id
       AND d.is_active = TRUE
       AND d.start_date <= NOW()
       AND d.end_date >= NOW()
     WHERE uff.user_id = ?
     ORDER BY f.name_fi`,
    [userId],
  );
  return rows.map((row) => {
    const originalPrice = Number(row.price);
    const discountedPrice =
      row.discounted_price === null ? null : Number(row.discounted_price);
    const isDiscounted = discountedPrice !== null;
    const discountPercentage =
      isDiscounted && originalPrice > 0
        ? Math.round((1 - discountedPrice / originalPrice) * 100)
        : null;

    return {
      ...row,
      price: isDiscounted ? discountedPrice : originalPrice,
      original_price: originalPrice,
      discounted_price: discountedPrice,
      effective_price: isDiscounted ? discountedPrice : originalPrice,
      is_discounted: isDiscounted,
      discount_title: row.discount_title ?? null,
      discount_badge: isDiscounted
        ? row.discount_title
          ? `Alennus - ${row.discount_title}`
          : "Alennettu"
        : null,
      discount_percentage: discountPercentage,
    };
  });
};

/**
 * Remove a food from a user's favorites.
 *
 * @param {number} foodId ID of the food to remove.
 * @param {number} userId ID of the user removing the favorite.
 * @returns {Promise<void>} Resolves when the favorite is removed.
 */
const unlikeFoodItem = async (foodId, userId) => {
  await promisePool.execute(
    `DELETE FROM User_favourite_Food
     WHERE user_id = ? AND food_id = ?`,
    [userId, foodId],
  );
};

/**
 * Removes a food from a restaurant's menu.
 *
 * @param {number} restaurantId Restaurant ID.
 * @param {number} foodId Food ID.
 * @returns {Promise<boolean>} Returns true if a food was removed,
 * otherwise false.
 */
const removeFoodByRestaurant = async (restaurantId, foodId) => {
  const [result] = await promisePool.execute(
    `DELETE FROM Restaurant_Food
     WHERE restaurant_id = ?
     AND food_id = ?`,
    [restaurantId, foodId],
  );

  if (result.affectedRows === 0) {
    return false;
  }

  return true;
};

/**
 * Updates food.
 *
 * @param {number} id Food ID.
 * @param {Object} food Updated food data.
 * @returns {Promise<boolean>} Returns true if the food was updated,
 * otherwise false.
 */
const updateFood = async (id, food) => {
  const [result] = await promisePool.execute(
    `UPDATE Food
     SET
       name_fi = ?,
       name_eng = ?,
       description_fi = ?,
       description_eng = ?,
       image_url = ?,
       is_available = ?,
       price = ?,
       category_id = ?
     WHERE food_id = ?`,
    [
      food.name_fi,
      food.name_eng,
      food.description_fi,
      food.description_eng,
      food.image_url,
      food.is_available,
      food.price,
      food.category_id,
      id,
    ],
  );

  if (result.affectedRows === 0) {
    return false;
  }

  await promisePool.execute(
    `DELETE FROM Food_Restrictions
     WHERE food_id = ?`,
    [id],
  );

  if (food.restrictions?.length) {
    for (const restrictionId of food.restrictions) {
      await promisePool.execute(
        `INSERT INTO Food_Restrictions
          (food_id, restriction_id)
         VALUES (?, ?)`,
        [id, restrictionId],
      );
    }
  }

  return true;
};

/**
 * Creates a new food item.
 *
 * @param {number} restaurantId Restaurant ID.
 * @param {Object} food Food data.
 * @returns {Promise<Object>} Returns the created food ID.
 */

const addFood = async (restaurantId, food) => {
  const [result] = await promisePool.execute(
    `
    INSERT INTO Food (
      name_fi,
      name_eng,
      description_fi,
      description_eng,
      price,
      is_available,
      category_id,
      image_url
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `,
    [
      food.name_fi,
      food.name_eng,
      food.description_fi,
      food.description_eng,
      food.price,
      food.is_available,
      food.category_id,
      food.image_url,
    ],
  );

  const foodId = result.insertId;

  await promisePool.execute(
    `
    INSERT INTO Restaurant_Food
    (restaurant_id, food_id)
    VALUES (?, ?)
    `,
    [restaurantId, foodId],
  );

  if (food.restrictions?.length) {
    for (const restrictionId of food.restrictions) {
      await promisePool.execute(
        `
      INSERT INTO Food_Restrictions
      (food_id, restriction_id)
      VALUES (?, ?)
      `,
        [foodId, restrictionId],
      );
    }
  }

  return {
    food_id: foodId,
  };
};

export {
  listFoodsByRestaurant,
  likeFoodItem,
  listFavoriteFoods,
  unlikeFoodItem,
  removeFoodByRestaurant,
  updateFood,
  addFood,
};
