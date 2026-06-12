const { pool } = require("../config/db");

async function listByUserId(userId) {
  const sql = `
    SELECT id, nome_sorteio, user_id, data_sorteio, numeros_sorteados
    FROM historico
    WHERE user_id = ?
    ORDER BY data_sorteio DESC, id DESC
  `;
  const [rows] = await pool.query(sql, [userId]);
  return rows.map((row) => ({
    ...row,
    numeros_sorteados: typeof row.numeros_sorteados === "string"
      ? JSON.parse(row.numeros_sorteados)
      : row.numeros_sorteados,
  }));
}

async function getByIdForUser({ historicoId, userId }) {
  const [rows] = await pool.query(
    "SELECT id, nome_sorteio, user_id, data_sorteio, numeros_sorteados FROM historico WHERE id = ? AND user_id = ? LIMIT 1",
    [historicoId, userId]
  );

  if (!rows.length) {
    return null;
  }

  const row = rows[0];
  return {
    ...row,
    numeros_sorteados: typeof row.numeros_sorteados === "string"
      ? JSON.parse(row.numeros_sorteados)
      : row.numeros_sorteados,
  };
}

async function createForUser(userId, { nome_sorteio = null, data_sorteio, numeros_sorteados }) {
  const numerosJson = JSON.stringify(numeros_sorteados);
  const maxAttempts = 30;
  let createdId = null;

  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const candidateId = Math.floor(Math.random() * 9999) + 1;

    const [existingRows] = await pool.query(
      "SELECT id FROM historico WHERE id = ? LIMIT 1",
      [candidateId]
    );

    if (existingRows.length > 0) {
      continue;
    }

    try {
      await pool.query(
        `
          INSERT INTO historico (id, nome_sorteio, user_id, data_sorteio, numeros_sorteados)
          VALUES (?, ?, ?, ?, ?)
        `,
        [candidateId, nome_sorteio, userId, data_sorteio, numerosJson]
      );
      createdId = candidateId;
      break;
    } catch (error) {
      if (error?.code === "ER_DUP_ENTRY") {
        continue;
      }
      throw error;
    }
  }

  if (createdId === null) {
    throw new Error("Nao foi possivel gerar um id unico para o sorteio.");
  }

  const [rows] = await pool.query(
    "SELECT id, nome_sorteio, user_id, data_sorteio, numeros_sorteados FROM historico WHERE id = ? LIMIT 1",
    [createdId]
  );

  const row = rows[0];
  return {
    ...row,
    numeros_sorteados: typeof row.numeros_sorteados === "string"
      ? JSON.parse(row.numeros_sorteados)
      : row.numeros_sorteados,
  };
}

async function saveNumerosSorteadosByIdForUser({ historicoId, userId, numeros_sorteados }) {
  const numerosJson = JSON.stringify(numeros_sorteados);

  const [updateResult] = await pool.query(
    `
      UPDATE historico
      SET numeros_sorteados = ?
      WHERE id = ? AND user_id = ?
    `,
    [numerosJson, historicoId, userId]
  );

  if (!updateResult?.affectedRows) {
    return null;
  }

  const [rows] = await pool.query(
    "SELECT id, nome_sorteio, user_id, data_sorteio, numeros_sorteados FROM historico WHERE id = ? AND user_id = ? LIMIT 1",
    [historicoId, userId]
  );

  const row = rows[0];
  return {
    ...row,
    numeros_sorteados: typeof row.numeros_sorteados === "string"
      ? JSON.parse(row.numeros_sorteados)
      : row.numeros_sorteados,
  };
}

module.exports = {
  listByUserId,
  getByIdForUser,
  createForUser,
  saveNumerosSorteadosByIdForUser,
};
