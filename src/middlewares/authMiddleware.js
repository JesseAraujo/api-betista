const authService = require("../services/authService");
const { verifyAuthToken } = require("../utils/authToken");
const { isValidGuid } = require("../utils/guid");

async function requireLoggedUser(req, res, next) {
  try {
    const authTokenRaw = req.header("x-auth-token");
    let userId = null;

    if (authTokenRaw) {
      const tokenPayload = verifyAuthToken(authTokenRaw);
      userId = tokenPayload?.userId || null;
    } else {
      const userIdRaw = String(req.header("x-user-id") || "").trim();
      userId = isValidGuid(userIdRaw) ? userIdRaw : null;
    }

    if (!userId) {
      return res.status(401).json({
        message: "Usuario nao autenticado. Informe um x-auth-token valido.",
      });
    }

    const user = await authService.getUserById(userId);
    if (!user) {
      return res.status(401).json({ message: "Usuario nao encontrado." });
    }

    if (Number(user.is_logged_in) !== 1) {
      return res.status(401).json({ message: "Usuario nao esta logado." });
    }

    req.auth = {
      userId: user.id,
      login: user.login,
      isAdmin: Number(user.is_admin) === 1,
    };
    return next();
  } catch (error) {
    return next(error);
  }
}

module.exports = { requireLoggedUser };
