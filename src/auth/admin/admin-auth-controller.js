import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { findUserByUsername, findUserById } from "./admin-auth-model.js";
import "dotenv/config";

/**
 * Authenticates user and generates JWT.
 *
 * @async
 *
 * @param {import("express").Request} req Express request containing username and password.
 * @param {import("express").Response} res Express response object.
 * @param {import("express").NextFunction} next Express next middleware function.
 * @returns {Promise<void>} Sends the authenticated user and JWT, or forwards an error.
 */
const postLogin = async (req, res, next) => {
  const user = await findUserByUsername(req.body.username);

  console.log(user);

  if (!user) {
    const newError = new Error("No user was found!");
    newError.status = 401;
    return next(newError);
  }

  const passwordMatch = await bcrypt.compare(
    req.body.password,
    user.password_hash,
  );

  if (!passwordMatch) {
    const newError = new Error("Password doesn't match");
    newError.status = 401;
    return next(newError);
  }

  const userWithNoPassword = {
    user_id: user.user_id,
    username: user.username,
    email: user.email,
    role: "admin",
  };

  const token = jwt.sign(userWithNoPassword, process.env.JWT_SECRET, {
    expiresIn: "24h",
  });

  res.json({ user: userWithNoPassword, token });
};

/**
 * Logs out the admin.
 *
 * @param {import("express").Request} req Express request object.
 * @param {import("express").Response} res Express response object.
 * @returns {void} sends a logout success message.
 */
const postLogout = (req, res) => {
  res.json({ message: "Logout successfull!" });
};

/**
 * Gets the current authenticated user.
 *
 * @param {import("express").Request} req Express request.
 * @param {import("express").Response} res Express response.
 * @param {import("express").NextFunction} next Express next function.
 */
const getCurrentUser = async (req, res, next) => {
  try {
    const userId = res.locals.user.user_id;

    const user = await findUserById(userId);

    if (!user) {
      const error = new Error("User not found");
      error.status = 404;
      return next(error);
    }

    res.json(user);
  } catch (error) {
    next(error);
  }
};

export { postLogin, postLogout, postUser, postUserCheck, getCurrentUser };
