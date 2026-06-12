const { pool } = require("../config/db");
const { generateGuid } = require("../utils/guid");

function mapApostaRow(row) {
  return {
    id: row.id,
    userId: row.user_id,
    nomeUsuario: row.nome_usuario,
    placarBrasil: row.placar_brasil,
    placarVisitante: row.placar_visitante,
    brasilVence: Number(row.brasil_vence) === 1,
    pontuacao: Number(row.pontuacao) || 0,
    createdAt: row.created_at,
  };
}

function mapPartidaRow(row, apostas = []) {
  return {
    id: row.id,
    teamUm: row.team_um,
    teamVisitante: row.team_visitante,
    placarBrasil: row.placar_brasil,
    placarVisitante: row.placar_visitante,
    brasilVenceu: row.brasil_venceu === null ? null : Number(row.brasil_venceu) === 1,
    rodada: row.rodada,
    dataPartida: row.data_partida,
    finalizada: Number(row.finalizada) === 1,
    apostas,
  };
}

async function listApostasByPartidaId(partidaId) {
  const [rows] = await pool.query(
    `
      SELECT id, partida_id, user_id, nome_usuario, placar_brasil, placar_visitante, brasil_vence, pontuacao, created_at
      FROM aposta
      WHERE partida_id = ?
      ORDER BY created_at DESC
    `,
    [partidaId]
  );
  return rows.map(mapApostaRow);
}

async function listAll() {
  const [rows] = await pool.query(
    `
      SELECT id, team_um, team_visitante, placar_brasil, placar_visitante, brasil_venceu, rodada, data_partida, finalizada
      FROM partida
      ORDER BY rodada ASC, data_partida ASC
    `
  );

  const partidas = [];
  for (const row of rows) {
    const apostas = await listApostasByPartidaId(row.id);
    partidas.push(mapPartidaRow(row, apostas));
  }
  return partidas;
}

async function getById(partidaId) {
  const [rows] = await pool.query(
    `
      SELECT id, team_um, team_visitante, placar_brasil, placar_visitante, brasil_venceu, rodada, data_partida, finalizada
      FROM partida
      WHERE id = ?
      LIMIT 1
    `,
    [partidaId]
  );

  if (!rows.length) {
    return null;
  }

  const apostas = await listApostasByPartidaId(partidaId);
  return mapPartidaRow(rows[0], apostas);
}

async function create({ teamUm, teamVisitante, rodada, dataPartida }) {
  const partidaId = generateGuid();
  await pool.query(
    `
      INSERT INTO partida (id, team_um, team_visitante, rodada, data_partida)
      VALUES (?, ?, ?, ?, ?)
    `,
    [partidaId, teamUm, teamVisitante, rodada, dataPartida]
  );
  return getById(partidaId);
}

function calcularPontuacaoAposta(aposta, placarBrasil, placarVisitante, brasilVenceu) {
  let pontos = 0;

  if (Number(aposta.brasil_vence) === (brasilVenceu ? 1 : 0)) {
    pontos += 1;
  }

  if (
    Number(aposta.placar_brasil) === placarBrasil &&
    Number(aposta.placar_visitante) === placarVisitante
  ) {
    pontos += 3;
  }

  return pontos;
}

async function finalizarPlacar(partidaId, { placarBrasil, placarVisitante }) {
  const partida = await getById(partidaId);
  if (!partida) {
    return null;
  }

  if (partida.finalizada) {
    const error = new Error("Partida ja finalizada.");
    error.statusCode = 409;
    throw error;
  }

  const brasilVenceu = placarBrasil > placarVisitante;

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    await connection.query(
      `
        UPDATE partida
        SET placar_brasil = ?, placar_visitante = ?, brasil_venceu = ?, finalizada = 1
        WHERE id = ?
      `,
      [placarBrasil, placarVisitante, brasilVenceu ? 1 : 0, partidaId]
    );

    const [apostas] = await connection.query(
      "SELECT id, user_id, placar_brasil, placar_visitante, brasil_vence FROM aposta WHERE partida_id = ?",
      [partidaId]
    );

    for (const aposta of apostas) {
      const pontos = calcularPontuacaoAposta(aposta, placarBrasil, placarVisitante, brasilVenceu);
      await connection.query("UPDATE aposta SET pontuacao = ? WHERE id = ?", [pontos, aposta.id]);
      if (pontos > 0) {
        await connection.query(
          "UPDATE login SET pontuacao_total = pontuacao_total + ? WHERE id = ?",
          [pontos, aposta.user_id]
        );
      }
    }

    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }

  return getById(partidaId);
}

async function getRodadaAtual() {
  const [rows] = await pool.query(
  `
    SELECT COALESCE(MAX(rodada), 1) AS rodada_atual
    FROM partida
    WHERE finalizada = 0
  `
  );
  return Number(rows[0]?.rodada_atual) || 1;
}

module.exports = {
  listAll,
  getById,
  create,
  finalizarPlacar,
  getRodadaAtual,
  mapApostaRow,
};
