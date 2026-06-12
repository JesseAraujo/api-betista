const { Router } = require("express");
const historicoController = require("../controllers/historicoController");
const { requireLoggedUser } = require("../middlewares/authMiddleware");

const router = Router();

router.use(requireLoggedUser);
router.get("/", historicoController.list);
router.get("/:id", historicoController.getById);
router.post("/", historicoController.create);
router.post("/novo-sorteio", historicoController.createNovoSorteio);
router.patch("/:id/numeros-sorteados", historicoController.saveNumerosSorteadosById);

module.exports = router;
