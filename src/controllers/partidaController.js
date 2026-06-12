const partidaService = require("../services/partidaService");
const { isValidGuid } = require("../utils/guid");

function isBlank(value) {
  return value === undefined || value === null || String(value).trim() === "";
}

function isValidScore(value) {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed >= 0;
}

async function list(req, res, next) {
  try {
    const partidas = await partidaService.listAll();
    return res.json(partidas);
  } catch (error) {
    return next(error);
  }
}

async function getById(req, res, next) {
  try {
    const partidaId = String(req.params.id || "").trim();
    if (!isValidGuid(partidaId)) {
      return res.status(400).json({ message: "Parametro id invalido." });
    }

    const partida = await partidaService.getById(partidaId);
    if (!partida) {
      return res.status(404).json({ message: "Partida nao encontrada." });
    }

    return res.json(partida);
  } catch (error) {
    return next(error);
  }
}

async function create(req, res, next) {
  try {
    const { teamUm, teamVisitante, rodada, dataPartida } = req.body || {};

    if (isBlank(teamVisitante) || isBlank(dataPartida)) {
      return res.status(400).json({
        message: "Campos obrigatorios: teamVisitante e dataPartida.",
      });
    }

    const parsedRodada = Number(rodada);
    if (!Number.isInteger(parsedRodada) || parsedRodada <= 0) {
      return res.status(400).json({ message: "Campo rodada deve ser um numero inteiro positivo." });
    }

    const created = await partidaService.create({
      teamUm: isBlank(teamUm) ? "Brasil" : String(teamUm).trim(),
      teamVisitante: String(teamVisitante).trim(),
      rodada: parsedRodada,
      dataPartida,
    });

    return res.status(201).json(created);
  } catch (error) {
    return next(error);
  }
}

async function finalizarPlacar(req, res, next) {
  try {
    const partidaId = String(req.params.id || "").trim();
    const { placarBrasil, placarVisitante } = req.body || {};

    if (!isValidGuid(partidaId)) {
      return res.status(400).json({ message: "Parametro id invalido." });
    }

    if (!isValidScore(placarBrasil) || !isValidScore(placarVisitante)) {
      return res.status(400).json({
        message: "Campos obrigatorios: placarBrasil e placarVisitante (inteiros >= 0).",
      });
    }

    try {
      const updated = await partidaService.finalizarPlacar(partidaId, {
        placarBrasil: Number(placarBrasil),
        placarVisitante: Number(placarVisitante),
      });

      if (!updated) {
        return res.status(404).json({ message: "Partida nao encontrada." });
      }

      return res.json(updated);
    } catch (error) {
      if (error.statusCode === 409) {
        return res.status(409).json({ message: error.message });
      }
      throw error;
    }
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  list,
  getById,
  create,
  finalizarPlacar,
};
