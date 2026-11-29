import express from "express";
import { postLogin, postUser, postLogout } from "./auth-controller.js";
import { body } from "express-validator";
import { authenticateToken } from "../middlewares/authentication.js";
import { validationErrors } from "../middlewares/error-handlers.js";

const authRouter = express.Router();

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

authRouter.route("/logout").get(authenticateToken, postLogout);

export default authRouter;
