import { listFoodsByRestaurant } from "./menu-model.js";

// Hakee tietyn ravintolan ruokalistan JSON-muodossa
const getMenuByRestaurant = async (req, res) => {
  try {
    const restaurantId = Number(req.params.restaurantId);

    if (!Number.isInteger(restaurantId) || restaurantId <= 0) {
      return res.status(400).json({ message: "Virheellinen ravintolan ID" });
    }

    let restrictionCode = null;
    if (req.query.restriction !== undefined) {
      restrictionCode = String(req.query.restriction).trim().toUpperCase();

      const allowedCodes = ["L", "G", "V"];
      if (!allowedCodes.includes(restrictionCode)) {
        return res
          .status(400)
          .json({ message: "Virheellinen ruokavaliokoodi" });
      }
    }

    const foods = await listFoodsByRestaurant(restaurantId, restrictionCode);

    if (!foods || foods.length === 0) {
      return res
        .status(404)
        .json({ message: "Ravintolalle ei löytynyt ruokia" });
    }

    res.json({
      message: "Ravintolan ruokalista",
      data: foods,
    });
  } catch (err) {
    console.error("Error fetching restaurant menu:", err);
    res.status(500).json({ message: "Virhe haettaessa ruokalistaa" });
  }
};

export { getMenuByRestaurant };
