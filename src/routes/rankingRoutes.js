const { Router } = require("express");
const rankingController = require("../controllers/rankingController");

const router = Router();

router.get("/", rankingController.list);

module.exports = router;
