import promisePool from "../../utils/database.js";

export async function listDiscountsByRestaurantId(restaurantId) {
  const [rows] = await promisePool.query(
    `SELECT discount_id, restaurant_id, title, start_date, end_date, is_active
     FROM Discounts
     WHERE restaurant_id = ?`,
    [restaurantId],
  );
  return rows;
}

/**
 * Delete a discount by ID.
 *
 * @param {number} id Discount ID.
 * @returns {Promise<boolean>} True if the discount was deleted, otherwise false.
 */

const removeDiscount = async (id) => {
  const [result] = await promisePool.execute(
    "DELETE FROM Discounts WHERE discount_id = ?",
    [id],
  );

  if (result.affectedRows === 0) {
    return false;
  }

  return true;
};

/**
 * Creates a new discount and links it to a food item.
 *
 * @param {Object} discount Discount data.
 * @param {string} discount.title Discount title.
 * @param {string} discount.start_date Discount start date.
 * @param {string} discount.end_date Discount end date.
 * @param {boolean} discount.is_active Discount status.
 * @param {number} discount.food_id Food ID.
 * @param {number} discount.discounted_price Discounted food price.
 * @param {number} id Restaurant ID.
 * @returns {Promise<Object|boolean>} Created discount ID or false.
 */

const addDiscount = async (discount, restaurantId) => {
  const [discountResult] = await promisePool.execute(
    `
    INSERT INTO Discounts (
      restaurant_id,
      title,
      start_date,
      end_date,
      is_active
    )
    VALUES (?, ?, ?, ?, ?)
    `,
    [
      restaurantId,
      discount.title,
      discount.start_date,
      discount.end_date,
      discount.is_active,
    ],
  );

  if (discountResult.affectedRows === 0) {
    return false;
  }

  const discountId = discountResult.insertId;

  await promisePool.execute(
    `
    INSERT INTO Food_Discounts (
      food_id,
      discount_id,
      discounted_price
    )
    VALUES (?, ?, ?)
    `,
    [discount.food_id, discountId, discount.discounted_price],
  );

  return {
    discount_id: discountId,
  };
};

export { removeDiscount, addDiscount };
