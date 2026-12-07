import { getAllStatus } from "./status-model.js";

/**
 * Fetches all status records.
 *
 * @async
 * @function fetchStatus
 * @param {import("express").Request} req - Express request object.
 * @param {import("express").Response} res - Express response object.
 * @returns {Promise<void>} Sends a JSON response containing the status records or an error message.
 *
 * @throws {Error} Handles errors that occur while fetching status records.
 */
const fetchStatus = async (req, res) => {
  try {
    const status = await getAllStatus();

    res.status(200).json(status);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch status" });
  }
};

export { fetchStatus };
