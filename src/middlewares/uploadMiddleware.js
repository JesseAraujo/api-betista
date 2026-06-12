const fs = require("fs");
const path = require("path");
const multer = require("multer");
const { generateGuid } = require("../utils/guid");

const uploadsDir = path.join(process.cwd(), "uploads", "profiles");

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname || "").toLowerCase() || ".jpg";
    cb(null, `${generateGuid()}${extension}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (allowed.includes(file.mimetype)) {
      return cb(null, true);
    }
    return cb(new Error("Formato de imagem invalido. Use JPEG, PNG, WEBP ou GIF."));
  },
});

const uploadProfileImage = upload.single("imagem");

module.exports = { uploadProfileImage, uploadsDir };
