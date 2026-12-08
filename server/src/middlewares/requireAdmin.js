export const requireAdmin = (req, res, next) => {
    const user = res.locals.user;

    if (user?.role !== "ADMIN") {
        return res.status(403).json({ error: "Access denied. Admins only." });
    }

    next();
};