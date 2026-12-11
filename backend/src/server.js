const path = require("path");

require("dotenv").config({
  path: [
    path.join(__dirname, "..", ".env"),
    path.join(__dirname, "..", "..", ".env"),
  ],
  quiet: true,
});

const app = require("./app");
const { initializeDatabase } = require("./data/database");

const DEFAULT_PORT = 3000;

function parsePort(value) {
  if (value === undefined || value === "") {
    return DEFAULT_PORT;
  }

  const text = String(value).trim();
  const port = Number(text);
  if (!/^\d+$/.test(text) || !Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(
      `PORT inválida: "${value}". Use um número inteiro entre 1 e 65535.`,
    );
  }

  return port;
}

async function startServer(port = parsePort(process.env.PORT)) {
  await initializeDatabase();

  return new Promise((resolve, reject) => {
    const server = app.listen(port);
    server.once("listening", () => resolve(server));
    server.once("error", reject);
  });
}

if (require.main === module) {
  let port;
  try {
    port = parsePort(process.env.PORT);
  } catch (error) {
    console.error(`Erro ao iniciar o servidor: ${error.message}`);
    process.exit(1);
  }

  startServer(port)
    .then(() => {
      console.log(`Servidor iniciado na porta ${port}`);
    })
    .catch((error) => {
      console.error(`Erro ao iniciar o servidor: ${error.message}`);
      process.exit(1);
    });
}

module.exports = { DEFAULT_PORT, parsePort, startServer };
