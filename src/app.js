const path = require("path");
const express = require("express");
const cors = require("cors");
const authRoutes = require("./routes/authRoutes");
const partidaRoutes = require("./routes/partidaRoutes");
const apostaRoutes = require("./routes/apostaRoutes");
const rankingRoutes = require("./routes/rankingRoutes");
const { testConnection, getSafeDbConfig } = require("./config/db");

const app = express();
const allowedOrigins = [
  "http://localhost:4200",
  "https://vcd-sorteio-front.vercel.app",
];

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error("Not allowed by CORS"));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "x-user-id", "x-auth-token"],
};

app.use(cors(corsOptions));
app.use(express.json());
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.get("/health/db", async (req, res) => {
  try {
    await testConnection();
    return res.json({ status: "ok", database: "connected" });
  } catch (error) {
    return res.status(503).json({
      status: "error",
      database: "disconnected",
      code: error?.code || null,
      message: error?.message || "Falha ao conectar no banco.",
      config: getSafeDbConfig(),
    });
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/partidas", partidaRoutes);
app.use("/api/apostas", apostaRoutes);
app.use("/api/ranking", rankingRoutes);

app.use((err, req, res, next) => {
  const errorPayload = {
    message: err?.message || "Erro interno no servidor.",
    code: err?.code || null,
    errno: err?.errno || null,
  };

  console.error("Unhandled API error:", {
    path: req.originalUrl,
    method: req.method,
    ...errorPayload,
  });

  res.status(500).json({
    message: "Erro interno no servidor.",
    details: errorPayload,
  });
});

module.exports = app;
