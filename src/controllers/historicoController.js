const historicoService = require("../services/historicoService");

function isValidNumbersArray(value) {
  return Array.isArray(value) && value.every((item) => typeof item === "number");
}

async function list(req, res, next) {
  try {
    const { userId } = req.auth;
    const historico = await historicoService.listByUserId(userId);
    return res.json(historico);
  } catch (error) {
    return next(error);
  }
}

async function getById(req, res, next) {
  try {
    const { userId } = req.auth;
    const historicoId = Number(req.params.id);

    if (!Number.isInteger(historicoId) || historicoId <= 0) {
      return res.status(400).json({
        message: "Parametro id invalido.",
      });
    }

    const historico = await historicoService.getByIdForUser({ historicoId, userId });

    if (!historico) {
      return res.status(404).json({
        message: "Sorteio nao encontrado para o usuario informado.",
      });
    }

    return res.json(historico);
  } catch (error) {
    return next(error);
  }
}

async function create(req, res, next) {
  try {
    const { userId } = req.auth;
    const { nome_sorteio, data_sorteio, numeros_sorteados } = req.body || {};

    if (!data_sorteio || !isValidNumbersArray(numeros_sorteados)) {
      return res.status(400).json({
        message: "Campos obrigatórios: data_sorteio e numeros_sorteados (array de números).",
      });
    }

    const created = await historicoService.createForUser(userId, {
      nome_sorteio,
      data_sorteio,
      numeros_sorteados,
    });

    return res.status(201).json(created);
  } catch (error) {
    return next(error);
  }
}

async function createNovoSorteio(req, res, next) {
  try {
    const { userId } = req.auth;
    const nomeSorteio = String(req.body?.nome_sorteio ?? "").trim();
    const data_sorteio = new Date();
    const numeros_sorteados = [];

    if (!nomeSorteio) {
      return res.status(400).json({
        message: "Campo obrigatorio: nome_sorteio.",
      });
    }

    const created = await historicoService.createForUser(userId, {
      nome_sorteio: nomeSorteio,
      data_sorteio,
      numeros_sorteados,
    });

    return res.status(201).json({
      id: created.id,
    });
  } catch (error) {
    return next(error);
  }
}

async function saveNumerosSorteadosById(req, res, next) {
  try {
    const { userId } = req.auth;
    const historicoId = Number(req.params.id);
    const { numeros_sorteados } = req.body || {};

    if (!Number.isInteger(historicoId) || historicoId <= 0) {
      return res.status(400).json({
        message: "Parametro id invalido.",
      });
    }

    if (!isValidNumbersArray(numeros_sorteados)) {
      return res.status(400).json({
        message: "Campo obrigatorio: numeros_sorteados (array de numeros).",
      });
    }

    const updated = await historicoService.saveNumerosSorteadosByIdForUser({
      historicoId,
      userId,
      numeros_sorteados,
    });

    if (!updated) {
      return res.status(404).json({
        message: "Sorteio nao encontrado para o usuario informado.",
      });
    }

    return res.json(updated);
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  list,
  getById,
  create,
  createNovoSorteio,
  saveNumerosSorteadosById,
};
