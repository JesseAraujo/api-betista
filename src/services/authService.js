const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const { pool } = require("../config/db");
const { generateGuid } = require("../utils/guid");

const DEFAULT_SALT_ROUNDS = 12;

const USER_SELECT_FIELDS = "id, nome, email, login, senha, imagem_perfil, pontuacao_total, is_admin, is_logged_in";

async function getUserByLogin(login) {
  const sql = `SELECT ${USER_SELECT_FIELDS} FROM login WHERE login = ? LIMIT 1`;
  const [rows] = await pool.query(sql, [login]);
  return rows[0] || null;
}

async function getUserByEmail(email) {
  const sql = `SELECT ${USER_SELECT_FIELDS} FROM login WHERE LOWER(email) = LOWER(?) LIMIT 1`;
  const [rows] = await pool.query(sql, [email]);
  return rows[0] || null;
}

async function getUserById(userId) {
  const sql = `SELECT ${USER_SELECT_FIELDS} FROM login WHERE id = ? LIMIT 1`;
  const [rows] = await pool.query(sql, [userId]);
  return rows[0] || null;
}

function mapPublicUser(user) {
  if (!user) {
    return null;
  }

  return {
    id: user.id,
    nome: user.nome,
    email: user.email,
    login: user.login,
    imagem_perfil: user.imagem_perfil || null,
    pontuacao_total: Number(user.pontuacao_total) || 0,
    is_admin: Number(user.is_admin) === 1,
    is_logged_in: Number(user.is_logged_in) === 1 ? 1 : 0,
  };
}

async function createUser({ nome, email, login, senha, imagemPerfil = null }) {
  const sql = `
    INSERT INTO login (id, nome, email, login, senha, imagem_perfil, is_logged_in)
    VALUES (?, ?, ?, ?, ?, ?, 0)
  `;
  const hashedPassword = await hashPassword(senha);
  const userId = generateGuid();

  await pool.query(sql, [userId, nome, email, login, hashedPassword, imagemPerfil]);
  return getUserById(userId);
}

async function setLoginStatus(userId, isLoggedIn) {
  const sql = "UPDATE login SET is_logged_in = ? WHERE id = ?";
  const [result] = await pool.query(sql, [isLoggedIn ? 1 : 0, userId]);
  return result.affectedRows > 0;
}

async function addPontuacao(userId, pontos) {
  if (!pontos) {
    return;
  }

  const sql = "UPDATE login SET pontuacao_total = pontuacao_total + ? WHERE id = ?";
  await pool.query(sql, [pontos, userId]);
}

function getSaltRounds() {
  const configured = Number(process.env.PASSWORD_SALT_ROUNDS);
  if (!Number.isInteger(configured) || configured < 10 || configured > 15) {
    return DEFAULT_SALT_ROUNDS;
  }

  return configured;
}

function isPasswordHash(value) {
  return typeof value === "string" && /^\$2[aby]\$\d{2}\$/.test(value);
}

async function hashPassword(password) {
  return bcrypt.hash(String(password), getSaltRounds());
}

async function comparePassword(plainPassword, storedPassword) {
  if (!storedPassword) {
    return false;
  }

  const rawPassword = String(plainPassword);
  const transportHash = hashTransportPassword(rawPassword);

  if (isPasswordHash(storedPassword)) {
    const plainMatch = await bcrypt.compare(rawPassword, storedPassword);
    if (plainMatch) {
      return true;
    }

    return bcrypt.compare(transportHash, storedPassword);
  }

  return rawPassword === String(storedPassword) || transportHash === String(storedPassword);
}

function hashTransportPassword(password) {
  return crypto.createHash("sha256").update(String(password)).digest("hex");
}

async function updateUserPassword(userId, hashedPassword) {
  const sql = "UPDATE login SET senha = ? WHERE id = ?";
  const [result] = await pool.query(sql, [hashedPassword, userId]);
  return result.affectedRows > 0;
}

module.exports = {
  getUserByLogin,
  getUserByEmail,
  getUserById,
  mapPublicUser,
  createUser,
  setLoginStatus,
  addPontuacao,
  isPasswordHash,
  hashPassword,
  comparePassword,
  updateUserPassword,
};
