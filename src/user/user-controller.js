import bcrypt from "bcrypt";
import { updateUserData } from "./user-model.js";

const editableUserFields = new Set([
  "username",
  "email",
  "phone_number",
  "name",
  "lastname",
  "address",
  "postal_code",
  "city",
  "password",
]);

/**
 * Updates user data based on the provided user ID and request body.
 *
 * @async
 *
 * @param {Object} req The Express request object containing user ID in params and user data in body.
 * @param {Object} res The Express response object used to send back the response.
 * @returns {Promise<void>} Resolves after sending the response.
 */
const updateUser = async (req, res) => {
  try {
    const userId = Number(req.params.userId);
    const userData = req.body;

    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(400).json({ message: "Virheellinen käyttäjä-ID" });
    }

    if (!userData || typeof userData !== "object" || Array.isArray(userData)) {
      return res.status(400).json({ message: "Virheelliset käyttäjätiedot" });
    }

    const unsupportedField = Object.keys(userData).find(
      (field) => !editableUserFields.has(field),
    );
    if (unsupportedField) {
      return res.status(400).json({
        message: `Tuntematon käyttäjätieto: ${unsupportedField}`,
      });
    }

    if (Object.keys(userData).length === 0) {
      return res.status(400).json({ message: "Ei päivitettäviä tietoja" });
    }

    if (userData.password) {
      userData.password_hash = await bcrypt.hash(userData.password, 12);
      delete userData.password;
    }

    await updateUserData(userId, userData);

    res.json({ message: "Käyttäjätiedot päivitetty" });
  } catch (err) {
    console.error("Error updating user data:", err);
    res.status(500).json({ message: "Virhe päivitettäessä käyttäjätietoja" });
  }
};

export { updateUser };
