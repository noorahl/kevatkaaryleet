import { getAllStatus } from "./status-model.js";

const fetchStatus = async (req, res) => {
  try {
    const status = await getAllStatus();

    res.status(200).json(status);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch status" });
  }
};

export { fetchStatus };
