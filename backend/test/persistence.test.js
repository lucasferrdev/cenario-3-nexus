const { spawn } = require("child_process");
const { EventEmitter } = require("events");
const fs = require("fs");
const net = require("net");
const os = require("os");
const path = require("path");

const SERVER_FILE = path.join(__dirname, "..", "src", "server.js");

function getFreePort() {
  return new Promise((resolve, reject) => {
    const probe = net.createServer();
    probe.once("error", reject);
    probe.listen(0, () => {
      const { port } = probe.address();
      probe.close(() => resolve(port));
    });
  });
}

function startProcess(env) {
  const child = spawn(process.execPath, [SERVER_FILE], {
    env: { ...process.env, ...env },
    stdio: ["ignore", "pipe", "pipe"],
  });
  let stdout = "";
  let stderr = "";
  child.stdout.on("data", (chunk) => {
    stdout += chunk;
  });
  child.stderr.on("data", (chunk) => {
    stderr += chunk;
  });

  const ready = new Promise((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error(`Servidor não iniciou: ${stderr}`)),
      10000,
    );
    child.stdout.on("data", () => {
      if (stdout.includes("Servidor iniciado na porta")) {
        clearTimeout(timer);
        resolve();
      }
    });
    child.once("exit", (code) => {
      clearTimeout(timer);
      reject(new Error(`Servidor encerrou com código ${code}: ${stderr}`));
    });
  });

  const exited = new Promise((resolve) => {
    child.once("exit", (code) => resolve({ code, stdout, stderr }));
  });
  ready.catch(() => {});

  return { child, ready, exited, output: () => ({ stdout, stderr }) };
}

async function stopProcess(server) {
  if (server.child.exitCode === null) {
    server.child.kill("SIGTERM");
  }
  await server.exited;
}

async function api(port, method, url, { body, token } = {}) {
  const response = await fetch(`http://127.0.0.1:${port}${url}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: response.status, body: await response.json() };
}

describe("inicialização e porta", () => {
  let directory;
  let running;

  beforeEach(() => {
    directory = fs.mkdtempSync(path.join(os.tmpdir(), "nexus-start-"));
  });

  afterEach(async () => {
    if (running) {
      await stopProcess(running);
      running = undefined;
    }
    fs.rmSync(directory, { recursive: true, force: true });
  });

  test("usa a porta definida em PORT", async () => {
    const port = await getFreePort();
    running = startProcess({
      PORT: String(port),
      DATABASE_FILE: path.join(directory, "app.db"),
    });

    await running.ready;

    expect(running.output().stdout).toContain(
      `Servidor iniciado na porta ${port}`,
    );
    const health = await api(port, "GET", "/health");
    expect(health).toEqual({ status: 200, body: { status: "ok" } });
  });

  test("usa a porta 3000 quando PORT não está definida", async () => {
    jest.resetModules();
    const previousPort = process.env.PORT;
    const previousFile = process.env.DATABASE_FILE;
    delete process.env.PORT;
    process.env.DATABASE_FILE = path.join(directory, "app.db");

    const app = require("../src/app");
    const database = require("../src/data/database");
    const { parsePort, startServer } = require("../src/server");
    const fakeServer = new EventEmitter();
    const listen = jest.spyOn(app, "listen").mockImplementation(() => {
      process.nextTick(() => fakeServer.emit("listening"));
      return fakeServer;
    });

    try {
      expect(parsePort(undefined)).toBe(3000);
      expect(parsePort("")).toBe(3000);
      await startServer();
      expect(listen).toHaveBeenCalledWith(3000);
    } finally {
      listen.mockRestore();
      await database.closeDatabase();
      if (previousPort === undefined) delete process.env.PORT;
      else process.env.PORT = previousPort;
      if (previousFile === undefined) delete process.env.DATABASE_FILE;
      else process.env.DATABASE_FILE = previousFile;
    }
  });

  test.each(["abc", "0", "70000", "30.5", "-1"])(
    "rejeita PORT inválida (%s) com mensagem clara",
    async (value) => {
      const server = startProcess({
        PORT: value,
        DATABASE_FILE: path.join(directory, "app.db"),
      });

      const { code, stderr, stdout } = await server.exited;

      expect(code).toBe(1);
      expect(stderr).toContain(`PORT inválida: "${value}"`);
      expect(stderr).toContain("entre 1 e 65535");
      expect(stdout).not.toContain("Servidor iniciado");
    },
  );
});

describe("persistência após reinício", () => {
  let directory;
  let running;

  beforeEach(() => {
    directory = fs.mkdtempSync(path.join(os.tmpdir(), "nexus-persist-"));
  });

  afterEach(async () => {
    if (running) {
      await stopProcess(running);
      running = undefined;
    }
    fs.rmSync(directory, { recursive: true, force: true });
  });

  test("mantém usuário e tarefa no mesmo arquivo SQLite", async () => {
    const databaseFile = path.join(directory, "dados", "app.db");
    const port = await getFreePort();
    const env = {
      PORT: String(port),
      DATABASE_FILE: databaseFile,
      JWT_SECRET: "persistence-secret",
    };
    const credentials = { email: "maria@example.com", password: "senha123" };

    running = startProcess(env);
    await running.ready;
    expect(fs.existsSync(databaseFile)).toBe(true);

    const registered = await api(port, "POST", "/auth/register", {
      body: { name: "Maria", ...credentials },
    });
    expect(registered.status).toBe(201);
    const firstLogin = await api(port, "POST", "/auth/login", {
      body: credentials,
    });
    const created = await api(port, "POST", "/tasks", {
      token: firstLogin.body.token,
      body: { title: "Comprar pão", description: "Integral" },
    });
    expect(created.status).toBe(201);

    await stopProcess(running);
    running = undefined;
    expect(fs.existsSync(databaseFile)).toBe(true);

    running = startProcess(env);
    await running.ready;

    const secondLogin = await api(port, "POST", "/auth/login", {
      body: credentials,
    });
    expect(secondLogin.status).toBe(200);
    const tasks = await api(port, "GET", "/tasks", {
      token: secondLogin.body.token,
    });
    expect(tasks.status).toBe(200);
    expect(tasks.body).toEqual([
      expect.objectContaining({
        id: created.body.id,
        title: "Comprar pão",
        description: "Integral",
        completed: false,
      }),
    ]);

    const duplicate = await api(port, "POST", "/auth/register", {
      body: { name: "Maria", ...credentials },
    });
    expect(duplicate.status).toBe(409);
  });
});
