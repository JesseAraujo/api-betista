const apostaService = require("../services/apostaService");
const partidaService = require("../services/partidaService");
const authService = require("../services/authService");
const { isValidGuid } = require("../utils/guid");

function isValidScore(value) {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed >= 0;
}

async function create(req, res, next) {
  try {
    const partidaId = String(req.params.partidaId || "").trim();
    const { placarBrasil, placarVisitante } = req.body || {};
    const { userId } = req.auth;

    if (!isValidGuid(partidaId)) {
      return res.status(400).json({ message: "Parametro partidaId invalido." });
    }

    if (!isValidScore(placarBrasil) || !isValidScore(placarVisitante)) {
      return res.status(400).json({
        message: "Campos obrigatorios: placarBrasil e placarVisitante (inteiros >= 0).",
      });
    }

    const user = await authService.getUserById(userId);
    if (!user) {
      return res.status(401).json({ message: "Usuario nao encontrado." });
    }

    const result = await apostaService.createOrUpdate({
      partidaId,
      userId,
      nomeUsuario: user.nome,
      placarBrasil: Number(placarBrasil),
      placarVisitante: Number(placarVisitante),
    });

    if (result.error === "NOT_FOUND") {
      return res.status(404).json({ message: "Partida nao encontrada." });
    }

    if (result.error === "PARTIDA_FINALIZADA") {
      return res.status(409).json({ message: "Nao e possivel apostar em partida ja finalizada." });
    }

    return res.status(result.updated ? 200 : 201).json(result.aposta);
  } catch (error) {
    return next(error);
  }
}

async function listMinhas(req, res, next) {
  try {
    const apostas = await apostaService.listByUserId(req.auth.userId);
    return res.json(apostas);
  } catch (error) {
    return next(error);
  }
}

async function listUltimasRodada(req, res, next) {
  try {
    const rodadaParam = req.query.rodada;
    const limit = req.query.limit;

    let rodada = Number(rodadaParam);
    if (!Number.isInteger(rodada) || rodada <= 0) {
      rodada = await partidaService.getRodadaAtual();
    }

    const apostas = await apostaService.listUltimasDaRodada({ rodada, limit });
    return res.json({
      rodada,
      apostas,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  create,
  listMinhas,
  listUltimasRodada,
};
