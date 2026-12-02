const requireAdmin = (req, res, next) => {
  const admin = res.locals.user;

  if (!admin || !admin.admin_id) {
    return res.status(403).json({ message: "Access denied. Admins only." });
  }

  next();
};

export { requireAdmin };
