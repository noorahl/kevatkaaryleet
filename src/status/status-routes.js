import express from "express";

import { fetchStatus } from "./status-controller.js";

const statusRouter = express.Router();

statusRouter.route("/").get(fetchStatus);

export default statusRouter;
