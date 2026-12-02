import { validationResult } from "express-validator";

/**
 * Middleware that checks for validation errors from express-validator.
 *
 * Collects all validation errors from the request and combines
 * them into a single error message. If validation fails, forwards
 * the error to the errorHandler middleware with status code 400.
 *
 * @param {import("express").Request} req Express request object.
 * @param {import("express").Response} res Express response object.
 * @param {import("express").NextFunction} next Express next middleware function.
 * @returns {Promise<void>} Calls next() if validation succeeds,
 * otherwise forwards the validation error.
 */
const validationErrors = async (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const messages = errors
      .array()
      .map((error) => `${error.path}: ${error.msg}`)
      .join(", ");

    const error = new Error(messages);

    error.status = 400;

    next(error);

    return;
  }

  next();
};

/**
 * Global Express error-handling middleware.
 *
 * Handles errors forwarded by other middleware and controllers.
 * Sends a JSON response containing the error message and HTTP status.
 * Uses status code 500 if no status code has been specified.
 *
 * @param {Error & { status?: number }} err Error object containing
 * an optional HTTP status code.
 * @param {import("express").Request} req Express request object.
 * @param {import("express").Response} res Express response object.
 * @param {import("express").NextFunction} next Express next middleware function.
 * @returns {void} Sends a JSON error response to the client.
 */
const errorHandler = (err, req, res, next) => {
  const status = err.status || 500;

  res.status(status).json({
    message: err.message,
    status,
  });
};

export { validationErrors, errorHandler };
