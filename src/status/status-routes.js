import express from "express";

import { fetchStatus } from "./status-controller.js";

const statusRouter = express.Router();

/**
 * @route GET /
 * @description Retrieves all available order statuses.
 *
 * @returns {200} Successfully retrieved order statuses.
 * @returns {500} Failed to fetch order statuses.
 **/
statusRouter.route("/").get(fetchStatus);

export default statusRouter;
