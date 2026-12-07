import express from "express";

import { updateUser } from "./user-controller.js";
import { authenticateToken } from "../middlewares/authentication.js";

const userRouter = express.Router();

/**
 * @api {put} /user/updateUser/:userId Update user by ID
 * @apiName UpdateUserById
 * @apiGroup Users
 * @apiDescription Updates information for a specific user.
 *
 * @apiParam {Number} userId User's ID.
 * @apiBody {String} [name] User name.
 * @apiBody {String} [lastname] User last name.
 * @apiBody {String} [email] User email address.
 * @apiBody {String} [phone_number] User phone number.
 * @apiBody {String} [address] User street address.
 * @apiBody {String} [postal_code] User postal code.
 * @apiBody {String} [city] User city.
 * @apiBody {String} [password] New user password.
 *
 * @apiSuccess {String} message User information updated successfully.
 */
userRouter.put("/updateUser/:userId", authenticateToken, updateUser);

export default userRouter;
