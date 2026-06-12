const rankingService = require("../services/rankingService");

async function list(req, res, next) {
  try {
    const limit = req.query.limit;
    const ranking = await rankingService.listRanking({ limit });
    return res.json(ranking);
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  list,
};
