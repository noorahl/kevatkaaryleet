import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { findAdminByUsername, findAdminById } from "./admin-auth-model.js";
import "dotenv/config";

/**
 * Authenticates admin and generates JWT.
 *
 * @async
 *
 * @param {import("express").Request} req Express request containing username and password.
 * @param {import("express").Response} res Express response object.
 * @param {import("express").NextFunction} next Express next middleware function.
 * @returns {Promise<void>} Sends the authenticated admin and JWT, or forwards an error.
 */
const postLogin = async (req, res, next) => {
  try {
    const adminUser = await findAdminByUsername(req.body.username);

    console.log(adminUser);

    if (!adminUser) {
      const newError = new Error("No admin was found!");
      newError.status = 401;
      return next(newError);
    }

    const passwordMatch = await bcrypt.compare(
      req.body.password,
      adminUser.password_hash,
    );

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing from environment variables");
    }

    if (!passwordMatch) {
      const newError = new Error("Password doesn't match");
      newError.status = 401;
      return next(newError);
    }

    const adminWithNoPassword = {
      admin_id: adminUser.admin_id,
      username: adminUser.username,
      restaurant_id: adminUser.restaurant_id,
      role: "admin",
    };

    const token = jwt.sign(adminWithNoPassword, process.env.JWT_SECRET, {
      expiresIn: "24h",
    });

    res.json({ user: adminWithNoPassword, token });
  } catch (error) {
    console.log("admin login error: ", error);
    next(error);
  }
};

/**
 * Logs out the admin.
 *
 * @param {import("express").Request} req Express request object.
 * @param {import("express").Response} res Express response object.
 * @returns {void} sends a logout success message.
 */
const postLogout = (req, res) => {
  res.json({ message: "Admin logout successful!" });
};

/**
 * Gets the current authenticated admin.
 *
 * @param {import("express").Request} req Express request.
 * @param {import("express").Response} res Express response.
 * @param {import("express").NextFunction} next Express next function.
 */
const getCurrentAdmin = async (req, res, next) => {
  try {
    const adminUserId = res.locals.user.admin_id;

    const admin = await findAdminById(adminUserId);

    if (!admin) {
      const error = new Error("Admin not found");
      error.status = 404;
      return next(error);
    }

    res.json(admin);
  } catch (error) {
    next(error);
  }
};

export { postLogin, postLogout, getCurrentAdmin };
