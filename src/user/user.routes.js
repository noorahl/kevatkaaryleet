import express from "express";

import { updateUserData } from "./user-model.js";

const userRouter = express.Router();

/**
 * @api {put} /user/updateUser/:userId Update user by ID
 * @apiName UpdateUserById
 * @apiGroup Users
 * @apiDescription Updates information for a specific user.
 *
 * @apiParam {Number} userId User's ID.
 * @apiBody {String} [name] User name.
 * @apiBody {String} [email] User email address.
 * @apiBody {String} [phone_number] User phone number.
 *
 * @apiSuccess {String} message User information updated successfully.
 */
userRouter.put("/updateUser/:userId", updateUserData);

export default userRouter;
