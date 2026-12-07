import express from "express";
import {
  postLogin,
  postLogout,
  getCurrentAdmin,
} from "./admin-auth-controller.js";
import { body } from "express-validator";
import { authenticateToken } from "../../middlewares/authentication.js";
import { requireAdmin } from "../../middlewares/require-admin.js";
import { validationErrors } from "../../middlewares/error-handlers.js";

const authRouter = express.Router();

/**
 * @api {post} /admin/auth/login Admin login
 * @apiName PostLogin
 * @apiGroup Auth
 * @apiDescription Authenticates a admin using username and password.
 *
 * @apiBody {String{3-20}} username Alphanumeric username.
 * @apiBody {String} password Admin password.
 *
 * @apiSuccess {Object} admin Authenticated admin details.
 * @apiSuccess {number} admin.admin_id Admin's ID.
 * @apiSuccess {String} admin.username Admin's username.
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
 * @apiDefine AdminAuth
 * @apiHeader {String} Authorization Bearer access token.
 * @apiPermission Admin
 * @apiDescription Requires a valid authentication token and admin privileges.
 */
authRouter.use(authenticateToken, requireAdmin);

/**
 * @api {get} /admin/auth/me Authenticated admin's data.
 * @apiName GetMe
 * @apiGroup Auth
 * @apiDescription Gets the current authenticated admin's data using JWT.
 *
 * @apiHeader {String} Authorisation Bearer authentication token.
 *
 * @apiSuccess {Number} admin_id Admin's ID.
 * @apiSuccess {String} username Admin's username.
 */
authRouter.route("/me").get(getCurrentAdmin);

/**
 * @api {get} /admin/auth/logout Admin logout.
 * @apiName GetLogout
 * @apiGroup Auth
 * @apiDescription Logs out the authenticated admin.
 *
 * @apiSuccess {String} message Logout confirmation message.
 */
authRouter.route("/logout").get(postLogout);

export default authRouter;
