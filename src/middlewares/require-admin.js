/**
 * Middleware that checks whether the authenticated user is an admin.
 *
 * Checks if the decoded JWT stored in res.locals.user contains an
 * admin_id. If the admin_id is missing, access is denied with
 * HTTP status code 403.
 *
 * @param {import("express").Request} req Express request object.
 * @param {import("express").Response} res Express response object.
 * @param {import("express").NextFunction} next Express next middleware function.
 * @returns {void} Calls next() if the user is an admin,
 * otherwise sends a 403 Forbidden response.
 */
const requireAdmin = (req, res, next) => {
  const admin = res.locals.user;

  if (!admin || !admin.admin_id) {
    return res.status(403).json({ message: "Access denied. Admins only." });
  }

  next();
};

export { requireAdmin };
