import {
  listAllRestaurants,
  listAllAnnouncements,
} from "./restaurant-model.js";

// Hakee ravintoloiden yhteystiedot restaurant-modelista.
// Palauttaa vastauksen json muodossa

const getAllRestaurants = async (req, res) => {
  const restaurants = await listAllRestaurants();

  if (!restaurants) {
    return res.status(404).json({ message: "Ravintoloita ei löytynyt" });
  }

  res.json({
    message: "Ravintolat:",
    data: restaurants,
  });
};

const getAnnouncementsById = async (req, res) => {
  const announcements = await listAllAnnouncements(req.params.id);

  if (!announcements) {
    return res.status(404).json({ message: "Tiedotteita ei löytynyt" });
  }

  res.json({
    message: "Tiedotteet:",
    data: announcements,
  });
};

export { getAllRestaurants, getAnnouncementsById };
