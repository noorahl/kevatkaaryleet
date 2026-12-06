import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import {
  addUser,
  findUserByUsername,
  checkIfUsernameExists,
  findUserById,
} from "./user-auth-model.js";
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
  try {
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
      role: "user",
    };

    const token = jwt.sign(userWithNoPassword, process.env.JWT_SECRET, {
      expiresIn: "24h",
    });

    res.json({ user: userWithNoPassword, token });
  } catch (error) {
    next(error);
  }
};

/**
 * Registers new user, saves their data to the database and generates a JWT.
 * User's password is hashed before storing.
 *
 * @async
 *
 * @param {import("express").Request} req Express request containing username, email and password.
 * @param {import("express").Response} res Express response object.
 * @param {import("express").NextFunction} next Express next middleware function.
 * @returns {Promise<void>} Sends a success response containing the user and JWT, or forwards an error.
 */
const postUser = async (req, res, next) => {
  if (!req.body) {
    const error = new Error("No user data!");
    error.status = 400;
    return next(error);
  }

  const { username, email, password } = req.body;

  const hashedPassword = await bcrypt.hashSync(password, 10);

  try {
    const userData = await addUser({
      username,
      email,
      password: hashedPassword,
    });

    if (userData.error) {
      return next(new Error(userData.error));
    }

    console.log(userData);

    const user = {
      user_id: userData.user_id,
      username,
      email,
      role: "user",
    };

    const token = jwt.sign(user, process.env.JWT_SECRET, {
      expiresIn: "24h",
    });

    res
      .status(201)
      .json({ message: "User added successfully", user: user, token });
  } catch (error) {
    next(error);
  }
};

/**
 * Logs out the user.
 *
 * @param {import("express").Request} req Express request object.
 * @param {import("express").Response} res Express response object.
 * @returns {void} sends a logout success message.
 */
const postLogout = (req, res) => {
  res.json({ message: "Logout successfull!" });
};

/**
 * Checks whether the username already exists.
 *
 * @async
 *
 * @param {import("express").Request} req Express request containing username.
 * @param {import("express").Response} res Express response object.
 * @param {import("express").NextFunction} next Express next middleware function.
 * @returns {Promise<void>} Sends username availability or forwards an error.
 */
const postUserCheck = async (req, res, next) => {
  try {
    const { username } = req.body;

    const exists = await checkIfUsernameExists(username);

    res.json({ available: !exists });
  } catch (error) {
    next(error);
  }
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

    const { password_hash, ...userWithoutPassword } = user;

    res.json({
      ...userWithoutPassword,
      role: "user",
    });
  } catch (error) {
    next(error);
  }
};

export { postLogin, postLogout, postUser, postUserCheck, getCurrentUser };
