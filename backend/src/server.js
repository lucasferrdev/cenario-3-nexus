require("dotenv").config();

const app = require("./app");

function parsePort(value) {
  if (!value) {
    return 3000;
  }

  const port = Number(value);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT deve ser um número inteiro entre 1 e 65535");
  }

  return port;
}

const port = parsePort(process.env.PORT);

app.listen(port, () => {
  console.log(`Servidor iniciado na porta ${port}`);
});
