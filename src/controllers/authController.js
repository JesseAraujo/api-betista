const path = require("path");
const authService = require("../services/authService");
const apostaService = require("../services/apostaService");
const { generateAuthToken } = require("../utils/authToken");
const {
  createPasswordRecoveryToken,
  verifyPasswordRecoveryToken,
} = require("../utils/passwordRecoveryToken");
const { sendPasswordRecoveryEmail } = require("../services/mailService");

function isBlank(value) {
  return value === undefined || value === null || String(value).trim() === "";
}

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || "").trim());
}

function getRecoveryBaseUrl() {
  const configured = String(process.env.PASSWORD_RECOVERY_FRONT_URL || "").trim();
  if (configured) {
    return configured.replace(/\/$/, "");
  }

  return "http://localhost:4200";
}

function buildProfileImageUrl(req, storedPath) {
  if (!storedPath) {
    return null;
  }

  if (storedPath.startsWith("http://") || storedPath.startsWith("https://")) {
    return storedPath;
  }

  const normalized = storedPath.replace(/\\/g, "/");
  if (normalized.startsWith("/")) {
    return `${req.protocol}://${req.get("host")}${normalized}`;
  }

  return `${req.protocol}://${req.get("host")}/${normalized}`;
}

async function register(req, res, next) {
  try {
    const { nome, email, login, senha, confirmaSenha } = req.body || {};

    if (isBlank(nome) || isBlank(email) || isBlank(login) || isBlank(senha) || isBlank(confirmaSenha)) {
      return res.status(400).json({ message: "Campos obrigatorios: nome, email, login, senha e confirma senha." });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({ message: "Informe um e-mail valido." });
    }

    if (String(senha) !== String(confirmaSenha)) {
      return res.status(400).json({ message: "Senha e confirma senha devem ser iguais." });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const normalizedLogin = String(login).trim();
    const existingUser = await authService.getUserByLogin(normalizedLogin);
    if (existingUser) {
      return res.status(409).json({ message: "Login ja cadastrado." });
    }

    const existingEmail = await authService.getUserByEmail(normalizedEmail);
    if (existingEmail) {
      return res.status(409).json({ message: "E-mail ja cadastrado." });
    }

    let imagemPerfil = null;
    if (req.file) {
      imagemPerfil = `/uploads/profiles/${path.basename(req.file.path)}`;
    }

    const createdUser = await authService.createUser({
      nome: String(nome).trim(),
      email: normalizedEmail,
      login: normalizedLogin,
      senha: String(senha),
      imagemPerfil,
    });

    const publicUser = authService.mapPublicUser(createdUser);
    publicUser.imagem_perfil = buildProfileImageUrl(req, publicUser.imagem_perfil);

    return res.status(201).json(publicUser);
  } catch (error) {
    return next(error);
  }
}

async function login(req, res, next) {
  try {
    const { login, senha } = req.body || {};

    if (isBlank(login) || isBlank(senha)) {
      return res.status(400).json({ message: "Campos obrigatorios: login e senha." });
    }

    const normalizedLogin = String(login).trim();
    const user = await authService.getUserByLogin(normalizedLogin);
    if (!user) {
      return res.status(401).json({ message: "Login ou senha invalidos." });
    }

    const passwordMatches = await authService.comparePassword(senha, user.senha);
    if (!passwordMatches) {
      return res.status(401).json({ message: "Login ou senha invalidos." });
    }

    if (!authService.isPasswordHash(user.senha)) {
      const hashedPassword = await authService.hashPassword(senha);
      await authService.updateUserPassword(user.id, hashedPassword);
    }

    await authService.setLoginStatus(user.id, true);
    const apostas = await apostaService.listByUserId(user.id);
    const authToken = generateAuthToken(user.id);

    const publicUser = authService.mapPublicUser({ ...user, is_logged_in: 1 });
    publicUser.imagem_perfil = buildProfileImageUrl(req, publicUser.imagem_perfil);

    return res.json({
      user: publicUser,
      authToken,
      apostas,
    });
  } catch (error) {
    return next(error);
  }
}

async function logout(req, res, next) {
  try {
    const { userId } = req.auth;
    await authService.setLoginStatus(userId, false);
    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
}

async function recoverPassword(req, res, next) {
  try {
    const { email } = req.body || {};
    const normalizedEmail = String(email || "").trim().toLowerCase();

    if (isBlank(normalizedEmail)) {
      return res.status(400).json({ message: "Campo obrigatorio: email." });
    }

    if (!isValidEmail(normalizedEmail)) {
      return res.status(400).json({ message: "Informe um e-mail valido." });
    }

    const user = await authService.getUserByEmail(normalizedEmail);
    if (!user) {
      return res.status(404).json({ message: "E-mail nao cadastrado." });
    }

    const token = createPasswordRecoveryToken({ userId: user.id, email: normalizedEmail });
    const expiresInMinutes = Number(process.env.PASSWORD_RECOVERY_EXPIRES_MINUTES || 60);
    const recoveryUrl = `${getRecoveryBaseUrl()}/recuperar-senha?token=${encodeURIComponent(token)}&email=${encodeURIComponent(normalizedEmail)}`;

    await sendPasswordRecoveryEmail({
      to: normalizedEmail,
      recoveryUrl,
      expiresInMinutes,
    });

    return res.status(200).json({
      message: "E-mail de recuperacao enviado com sucesso.",
    });
  } catch (error) {
    if (error?.code === "MAIL_NOT_CONFIGURED" || error?.code === "MAIL_FROM_NOT_CONFIGURED") {
      return res.status(500).json({ message: error.message });
    }

    return next(error);
  }
}

async function resetPassword(req, res, next) {
  try {
    const { token, email, senha, confirmaSenha } = req.body || {};
    const normalizedEmail = String(email || "").trim().toLowerCase();

    if (isBlank(token) || isBlank(normalizedEmail) || isBlank(senha) || isBlank(confirmaSenha)) {
      return res
        .status(400)
        .json({ message: "Campos obrigatorios: token, email, senha e confirmaSenha." });
    }

    if (!isValidEmail(normalizedEmail)) {
      return res.status(400).json({ message: "Informe um e-mail valido." });
    }

    if (String(senha) !== String(confirmaSenha)) {
      return res.status(400).json({ message: "Senha e confirma senha devem ser iguais." });
    }

    const tokenValidation = verifyPasswordRecoveryToken(token);
    if (!tokenValidation.valid) {
      return res.status(400).json({ message: "Link de recuperacao invalido ou expirado." });
    }

    const tokenPayload = tokenValidation.payload;
    if (tokenPayload.email !== normalizedEmail) {
      return res.status(400).json({ message: "Link de recuperacao invalido para este e-mail." });
    }

    const user = await authService.getUserByEmail(normalizedEmail);
    if (!user || String(user.id) !== String(tokenPayload.userId)) {
      return res.status(400).json({ message: "Link de recuperacao invalido ou expirado." });
    }

    const hashedPassword = await authService.hashPassword(String(senha));
    await authService.updateUserPassword(user.id, hashedPassword);
    await authService.setLoginStatus(user.id, false);

    return res.status(200).json({ message: "Senha redefinida com sucesso." });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  register,
  login,
  logout,
  recoverPassword,
  resetPassword,
};
