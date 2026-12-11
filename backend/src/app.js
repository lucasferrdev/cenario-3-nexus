const express = require("express");
const cors = require("cors");
const authRouter = require("./routes/auth");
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

  res.status(error.status || 500).json({
    error: error.message || "Erro interno do servidor",
  });
});

module.exports = app;
