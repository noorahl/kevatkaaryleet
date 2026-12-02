import jwt from "jsonwebtoken";
import "dotenv/config";

/**
 * Middleware that authenticates a request using a JWT.
 *
 * Extracts the Bearer token from the Authorization header,
 * verifies the token using the JWT secret and stores the
 * decoded user/admin information in res.locals.user.
 *
 * @param {import("express").Request} req Express request object.
 * @param {import("express").Response} res Express response object.
 * @param {import("express").NextFunction} next Express next middleware function.
 * @returns {void} Calls next() if the token is valid, otherwise
 * sends an appropriate HTTP error response.
 */
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (token === null) {
    return res.sendStatus(401);
  }

  try {
    res.locals.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (err) {
    res.status(403).send({ message: "Invalid token" });
  }
};

export { authenticateToken };
