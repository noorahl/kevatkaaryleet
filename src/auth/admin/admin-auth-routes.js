import express from "express";
import {
  postLogin,
  postUser,
  postLogout,
  postUserCheck,
  getCurrentUser,
} from "./admin-auth-controller.js";
import { body } from "express-validator";
import { authenticateToken } from "../../middlewares/authentication.js";
import { validationErrors } from "../../middlewares/error-handlers.js";

const authRouter = express.Router();

/**
 * @api {post} /auth/usernameExists If the username exists.
 * @apiName PostUsernameExists
 * @apiGroup Auth
 * @apiDescription Checks if the username exists in database.
 *
 * @apiBody {String} username Username to check.
 *
 * @apiSuccess {String} available Whether the username is available.
 */
authRouter.route("/usernameExists").post(postUserCheck);

/**
 * @api {post} /auth/login User login
 * @apiName PostLogin
 * @apiGroup Auth
 * @apiDescription Authenticates a user using username and password.
 *
 * @apiBody {String{3-20}} username Alphanumeric username.
 * @apiBody {String} password User password.
 *
 * @apiSuccess {Object} user Authenticated user details.
 * @apiSuccess {number} user.user_id User's ID.
 * @apiSuccess {String} user.username User's username.
 * @apiSuccess {String} user.email User's email.
 * @apiSuccess {String} token JWT authentication token.
 */
authRouter
  .route("/login")
  .post(
    body("username")
      .trim()
      .notEmpty()
      .isLength({ min: 3, max: 20 })
      .isAlphanumeric(),
    body("password").notEmpty(),
    validationErrors,
    postLogin,
  );

/**
 * @api {post} /auth/register User registration.
 * @apiName PostRegister
 * @apiGroup Auth
 * @apiDescription Registers a new user using email, username and password.
 *
 * @apiBody {String{3-20}} username Alphanumeric username.
 * @apiBody {String} email User's email.
 * @apiBody {String} password User password.
 *
 * @apiSuccess {String} message Success message.
 * @apiSuccess {Object} User Registered user details.
 * @apiSuccess {String} User.user_id Registered user's ID.
 */
authRouter
  .route("/register")
  .post(
    body("email").trim().notEmpty().isEmail(),
    body("username")
      .trim()
      .notEmpty()
      .isLength({ min: 3, max: 20 })
      .isAlphanumeric(),
    body("password").notEmpty().isLength({ min: 8 }),
    validationErrors,
    postUser,
  );

/**
 * @api {get} /auth/me Authenticated user's data.
 * @apiName GetMe
 * @apiGroup Auth
 * @apiDescription Gets the current authenticated user's data using JWT.
 *
 * @apiHeader {String} Authorisation Bearer authentication token.
 *
 * @apiSuccess {Number} user_id User's ID.
 * @apiSuccess {String} username User's username.
 * @apiSuccess {String} email User's email.
 */
authRouter.route("/me").get(authenticateToken, getCurrentUser);

/**
 * @api {get} /auth/logout User logout.
 * @apiName GetLogout
 * @apiGroup Auth
 * @apiDescription Logs out the authenticated user.
 *
 * @apiSuccess {String} message Logout confirmation message.
 */
authRouter.route("/logout").get(authenticateToken, postLogout);

export default authRouter;
