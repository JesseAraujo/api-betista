const { Router } = require("express");
const authController = require("../controllers/authController");
const { requireLoggedUser } = require("../middlewares/authMiddleware");
const { uploadProfileImage } = require("../middlewares/uploadMiddleware");

const router = Router();

function handleProfileUpload(req, res, next) {
  uploadProfileImage(req, res, (error) => {
    if (error) {
      return res.status(400).json({ message: error.message || "Falha no upload da imagem." });
    }
    return next();
  });
}

router.post("/register", handleProfileUpload, authController.register);
router.post("/login", authController.login);
router.post("/logout", requireLoggedUser, authController.logout);
router.post("/recuperar-senha", authController.recoverPassword);
router.post("/redefinir-senha", authController.resetPassword);

module.exports = router;
