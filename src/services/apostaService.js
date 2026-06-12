const { pool } = require("../config/db");
const { generateGuid } = require("../utils/guid");
const partidaService = require("./partidaService");

function calcularBrasilVence(placarBrasil, placarVisitante) {
  return placarBrasil > placarVisitante;
}

async function createOrUpdate({ partidaId, userId, nomeUsuario, placarBrasil, placarVisitante }) {
  const partida = await partidaService.getById(partidaId);
  if (!partida) {
    return { error: "NOT_FOUND" };
  }

  if (partida.finalizada) {
    return { error: "PARTIDA_FINALIZADA" };
  }

  const brasilVence = calcularBrasilVence(placarBrasil, placarVisitante);

  const [existing] = await pool.query(
    "SELECT id FROM aposta WHERE partida_id = ? AND user_id = ? LIMIT 1",
    [partidaId, userId]
  );

  if (existing.length) {
    await pool.query(
      `
        UPDATE aposta
        SET placar_brasil = ?, placar_visitante = ?, brasil_vence = ?, nome_usuario = ?, pontuacao = 0
        WHERE partida_id = ? AND user_id = ?
      `,
      [placarBrasil, placarVisitante, brasilVence ? 1 : 0, nomeUsuario, partidaId, userId]
    );

    const [rows] = await pool.query(
      "SELECT id, partida_id, user_id, nome_usuario, placar_brasil, placar_visitante, brasil_vence, pontuacao, created_at FROM aposta WHERE partida_id = ? AND user_id = ? LIMIT 1",
      [partidaId, userId]
    );
    return { aposta: partidaService.mapApostaRow(rows[0]), updated: true };
  }

  const apostaId = generateGuid();
  await pool.query(
    `
      INSERT INTO aposta (id, partida_id, user_id, nome_usuario, placar_brasil, placar_visitante, brasil_vence)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `,
    [apostaId, partidaId, userId, nomeUsuario, placarBrasil, placarVisitante, brasilVence ? 1 : 0]
  );

  const [rows] = await pool.query(
    "SELECT id, partida_id, user_id, nome_usuario, placar_brasil, placar_visitante, brasil_vence, pontuacao, created_at FROM aposta WHERE id = ? LIMIT 1",
    [apostaId]
  );
  return { aposta: partidaService.mapApostaRow(rows[0]), updated: false };
}

async function listUltimasDaRodada({ rodada, limit = 20 }) {
  const safeLimit = Math.min(Math.max(Number(limit) || 20, 1), 100);

  const [rows] = await pool.query(
    `
      SELECT
        a.id,
        a.partida_id,
        a.user_id,
        a.nome_usuario,
        a.placar_brasil,
        a.placar_visitante,
        a.brasil_vence,
        a.pontuacao,
        a.created_at,
        p.team_um,
        p.team_visitante,
        p.rodada,
        p.data_partida
      FROM aposta a
      INNER JOIN partida p ON p.id = a.partida_id
      WHERE p.rodada = ?
      ORDER BY a.created_at DESC
      LIMIT ${safeLimit}
    `,
    [rodada]
  );

  return rows.map((row) => ({
    ...partidaService.mapApostaRow(row),
    partida: {
      id: row.partida_id,
      teamUm: row.team_um,
      teamVisitante: row.team_visitante,
      rodada: row.rodada,
      dataPartida: row.data_partida,
    },
  }));
}

async function listByUserId(userId) {
  const [rows] = await pool.query(
    `
      SELECT
        a.id,
        a.partida_id,
        a.user_id,
        a.nome_usuario,
        a.placar_brasil,
        a.placar_visitante,
        a.brasil_vence,
        a.pontuacao,
        a.created_at,
        p.team_um,
        p.team_visitante,
        p.rodada,
        p.data_partida,
        p.finalizada
      FROM aposta a
      INNER JOIN partida p ON p.id = a.partida_id
      WHERE a.user_id = ?
      ORDER BY p.data_partida DESC, a.created_at DESC
    `,
    [userId]
  );

  return rows.map((row) => ({
    ...partidaService.mapApostaRow(row),
    partida: {
      id: row.partida_id,
      teamUm: row.team_um,
      teamVisitante: row.team_visitante,
      rodada: row.rodada,
      dataPartida: row.data_partida,
      finalizada: Number(row.finalizada) === 1,
    },
  }));
}

module.exports = {
  createOrUpdate,
  listUltimasDaRodada,
  listByUserId,
  calcularBrasilVence,
};
