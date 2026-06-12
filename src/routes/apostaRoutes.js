const { Router } = require("express");
const apostaController = require("../controllers/apostaController");
const { requireLoggedUser } = require("../middlewares/authMiddleware");

const router = Router();

router.get("/ultimas", apostaController.listUltimasRodada);
router.get("/minhas", requireLoggedUser, apostaController.listMinhas);

module.exports = router;
