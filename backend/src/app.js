const express = require("express");
const cors = require("cors");
const authRouter = require("./routes/auth");
const healthRouter = require("./routes/health");
const taskRouter = require("./routes/tasks");
const authenticateToken = require("./middleware/auth");

const app = express();

const corsOrigin = process.env.CORS_ORIGIN || "http://localhost:5173";

app.use(
  cors({
    origin: corsOrigin,
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);
app.use(express.json());
app.use("/health", healthRouter);
app.use("/auth", authRouter);
app.use("/tasks", authenticateToken, taskRouter);

app.use((req, res) => {
  res.status(404).json({ error: "Rota não encontrada" });
});

app.use((error, req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }

  if (error.type === "entity.parse.failed") {
    res.status(400).json({ error: "Corpo da requisição não é um JSON válido" });
    return;
  }

  const status = error.status || error.statusCode || 500;
  if (status >= 500) {
    console.error(error);
    res.status(500).json({ error: "Erro interno do servidor" });
    return;
  }

  res.status(status).json({
    error: error.message || "Requisição inválida",
  });
});

module.exports = app;
