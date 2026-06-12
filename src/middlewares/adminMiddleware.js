const authService = require("../services/authService");

async function requireAdmin(req, res, next) {
  try {
    const user = await authService.getUserById(req.auth.userId);
    if (!user || Number(user.is_admin) !== 1) {
      return res.status(403).json({ message: "Acesso restrito a administradores." });
    }
    return next();
  } catch (error) {
    return next(error);
  }
}

module.exports = { requireAdmin };
