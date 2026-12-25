// Allows admins, or the user whose id matches the given route parameter.
export function authorizeSelf(param) {
  return (req, res, next) => {
    const isAdmin = req.user?.role === "admin";
    const isSelf =
      req.user?.id != null && String(req.user.id) === String(req.params[param]);

    if (!isAdmin && !isSelf) {
      return res
        .status(403)
        .json({ message: "Access denied: this is not your account." });
    }
    next();
  };
}
