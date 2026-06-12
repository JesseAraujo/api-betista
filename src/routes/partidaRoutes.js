const { Router } = require("express");
const partidaController = require("../controllers/partidaController");
const apostaController = require("../controllers/apostaController");
const { requireLoggedUser } = require("../middlewares/authMiddleware");
const { requireAdmin } = require("../middlewares/adminMiddleware");

const router = Router();

router.get("/", partidaController.list);
router.get("/:id", partidaController.getById);
router.post("/", requireLoggedUser, requireAdmin, partidaController.create);
router.patch("/:id/placar", requireLoggedUser, requireAdmin, partidaController.finalizarPlacar);
router.post("/:partidaId/apostas", requireLoggedUser, apostaController.create);

module.exports = router;
