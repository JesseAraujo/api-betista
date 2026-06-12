const { pool } = require("../config/db");

async function listRanking({ limit = 50 } = {}) {
  const safeLimit = Math.min(Math.max(Number(limit) || 50, 1), 200);

  const [rows] = await pool.query(
    `
      SELECT id, nome, login, imagem_perfil, pontuacao_total
      FROM login
      ORDER BY pontuacao_total DESC, nome ASC
      LIMIT ${safeLimit}
    `
  );

  return rows.map((row, index) => ({
    posicao: index + 1,
    userId: row.id,
    nome: row.nome,
    login: row.login,
    imagemPerfil: row.imagem_perfil || null,
    pontuacaoTotal: Number(row.pontuacao_total) || 0,
  }));
}

module.exports = {
  listRanking,
};
