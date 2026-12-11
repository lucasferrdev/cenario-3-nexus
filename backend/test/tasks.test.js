const fs = require("fs");
const path = require("path");
const os = require("os");
const express = require("express");
const jwt = require("jsonwebtoken");
const request = require("supertest");
const database = require("../src/data/database");
const authenticateToken = require("../src/middleware/auth");
const taskRouter = require("../src/routes/tasks");

const app = express();
app.use(express.json());
app.use("/tasks", authenticateToken, taskRouter);
app.use((error, req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }
  res.status(error.status || 500).json({ error: error.message });
});

describe("POST /tasks", () => {
  let directory;
  let token;

  beforeEach(async () => {
    directory = fs.mkdtempSync(path.join(os.tmpdir(), "nexus-task-route-"));
    process.env.DATABASE_FILE = path.join(directory, "test.db");
    process.env.JWT_SECRET = "test-secret";
    await database.closeDatabase();
    await database.initializeDatabase();
    await database.run(
      "INSERT INTO users (id, name, email, password_hash, created_at) VALUES (?, ?, ?, ?, ?)",
      ["user-a", "A", "a@example.com", "hash", "2026-01-01"],
    );
    await database.run(
      "INSERT INTO users (id, name, email, password_hash, created_at) VALUES (?, ?, ?, ?, ?)",
      ["user-b", "B", "b@example.com", "hash", "2026-01-01"],
    );
    token = jwt.sign(
      { sub: "user-a", email: "a@example.com" },
      process.env.JWT_SECRET,
    );
  });

  afterEach(async () => {
    await database.closeDatabase();
    fs.rmSync(directory, { recursive: true, force: true });
    delete process.env.DATABASE_FILE;
    delete process.env.JWT_SECRET;
  });

  test("cria tarefa válida com completed false", async () => {
    const response = await request(app)
      .post("/tasks")
      .set("Authorization", `Bearer ${token}`)
      .send({ title: "Comprar pão", description: "Na padaria" });

    expect(response.status).toBe(201);
    expect(response.body).toEqual({
      id: expect.any(String),
      title: "Comprar pão",
      description: "Na padaria",
      completed: false,
      createdAt: expect.any(String),
      updatedAt: expect.any(String),
    });
  });

  test("retorna 400 para título inválido", async () => {
    const response = await request(app)
      .post("/tasks")
      .set("Authorization", `Bearer ${token}`)
      .send({ title: "" });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      error: "O título é obrigatório e deve ter até 100 caracteres",
    });
  });

  test("retorna 401 sem token", async () => {
    const response = await request(app)
      .post("/tasks")
      .send({ title: "Comprar pão" });

    expect(response.status).toBe(401);
  });

  test("lista somente tarefas do usuário autenticado", async () => {
    await request(app)
      .post("/tasks")
      .set("Authorization", `Bearer ${token}`)
      .send({ title: "Tarefa A" });
    const tokenB = jwt.sign(
      { sub: "user-b", email: "b@example.com" },
      process.env.JWT_SECRET,
    );
    await request(app)
      .post("/tasks")
      .set("Authorization", `Bearer ${tokenB}`)
      .send({ title: "Tarefa B" });

    const response = await request(app)
      .get("/tasks")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(1);
    expect(response.body[0].title).toBe("Tarefa A");
  });

  test("consulta tarefa própria e retorna 404 para tarefa de outro usuário", async () => {
    const created = await request(app)
      .post("/tasks")
      .set("Authorization", `Bearer ${token}`)
      .send({ title: "Tarefa A" });
    const tokenB = jwt.sign(
      { sub: "user-b", email: "b@example.com" },
      process.env.JWT_SECRET,
    );

    const own = await request(app)
      .get(`/tasks/${created.body.id}`)
      .set("Authorization", `Bearer ${token}`);
    const other = await request(app)
      .get(`/tasks/${created.body.id}`)
      .set("Authorization", `Bearer ${tokenB}`);

    expect(own.status).toBe(200);
    expect(other.status).toBe(404);
    expect(other.body).toEqual({ error: "Tarefa não encontrada" });
  });

  test("atualiza tarefa própria e altera updatedAt", async () => {
    const created = await request(app)
      .post("/tasks")
      .set("Authorization", `Bearer ${token}`)
      .send({ title: "Original" });
    const response = await request(app)
      .put(`/tasks/${created.body.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ title: "Atualizada", completed: true });

    expect(response.status).toBe(200);
    expect(response.body.title).toBe("Atualizada");
    expect(response.body.completed).toBe(true);
    expect(response.body.updatedAt).not.toBe(created.body.updatedAt);
  });

  test("retorna 400 para atualização inválida", async () => {
    const created = await request(app)
      .post("/tasks")
      .set("Authorization", `Bearer ${token}`)
      .send({ title: "Original" });
    const response = await request(app)
      .put(`/tasks/${created.body.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ completed: "true" });

    expect(response.status).toBe(400);
  });

  test("retorna 404 ao atualizar tarefa de outro usuário", async () => {
    const created = await request(app)
      .post("/tasks")
      .set("Authorization", `Bearer ${token}`)
      .send({ title: "Original" });
    const tokenB = jwt.sign(
      { sub: "user-b", email: "b@example.com" },
      process.env.JWT_SECRET,
    );
    const response = await request(app)
      .put(`/tasks/${created.body.id}`)
      .set("Authorization", `Bearer ${tokenB}`)
      .send({ completed: true });

    expect(response.status).toBe(404);
  });

  test("exclui tarefa própria com 204 e retorna 404 para outra", async () => {
    const created = await request(app)
      .post("/tasks")
      .set("Authorization", `Bearer ${token}`)
      .send({ title: "Original" });
    const response = await request(app)
      .delete(`/tasks/${created.body.id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(204);
    expect(response.text).toBe("");

    const tokenB = jwt.sign(
      { sub: "user-b", email: "b@example.com" },
      process.env.JWT_SECRET,
    );
    const other = await request(app)
      .delete(`/tasks/${created.body.id}`)
      .set("Authorization", `Bearer ${tokenB}`);
    expect(other.status).toBe(404);
  });

  test("mantém tarefa após fechar e reabrir o banco", async () => {
    const created = await request(app)
      .post("/tasks")
      .set("Authorization", `Bearer ${token}`)
      .send({ title: "Persistente" });

    await database.closeDatabase();
    await database.initializeDatabase();

    const response = await request(app)
      .get(`/tasks/${created.body.id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.title).toBe("Persistente");
    expect(response.headers["content-type"]).toMatch(/json/);
  });
});

describe("GET /tasks com filtro completed", () => {
  let directory;
  let tokenA;
  let tokenB;

  async function createTask(token, title, completed) {
    const created = await request(app)
      .post("/tasks")
      .set("Authorization", `Bearer ${token}`)
      .send({ title });
    if (completed) {
      await request(app)
        .put(`/tasks/${created.body.id}`)
        .set("Authorization", `Bearer ${token}`)
        .send({ completed: true });
    }
    return created.body;
  }

  function list(token, query = "") {
    return request(app)
      .get(`/tasks${query}`)
      .set("Authorization", `Bearer ${token}`);
  }

  function titles(response) {
    return response.body.map((task) => task.title).sort();
  }

  beforeEach(async () => {
    directory = fs.mkdtempSync(path.join(os.tmpdir(), "nexus-task-filter-"));
    process.env.DATABASE_FILE = path.join(directory, "test.db");
    process.env.JWT_SECRET = "test-secret";
    await database.closeDatabase();
    await database.initializeDatabase();
    for (const id of ["user-a", "user-b"]) {
      await database.run(
        "INSERT INTO users (id, name, email, password_hash, created_at) VALUES (?, ?, ?, ?, ?)",
        [id, id, `${id}@example.com`, "hash", "2026-01-01"],
      );
    }
    tokenA = jwt.sign({ sub: "user-a" }, process.env.JWT_SECRET);
    tokenB = jwt.sign({ sub: "user-b" }, process.env.JWT_SECRET);

    await createTask(tokenA, "A pendente", false);
    await createTask(tokenA, "A concluída", true);
    await createTask(tokenB, "B pendente", false);
    await createTask(tokenB, "B concluída", true);
  });

  afterEach(async () => {
    await database.closeDatabase();
    fs.rmSync(directory, { recursive: true, force: true });
    delete process.env.DATABASE_FILE;
    delete process.env.JWT_SECRET;
  });

  test("sem filtro retorna todas as tarefas próprias", async () => {
    const response = await list(tokenA);

    expect(response.status).toBe(200);
    expect(titles(response)).toEqual(["A concluída", "A pendente"]);
  });

  test("completed=true retorna somente as concluídas próprias", async () => {
    const response = await list(tokenA, "?completed=true");

    expect(response.status).toBe(200);
    expect(titles(response)).toEqual(["A concluída"]);
    expect(response.body.every((task) => task.completed)).toBe(true);
  });

  test("completed=false retorna somente as pendentes próprias", async () => {
    const response = await list(tokenA, "?completed=false");

    expect(response.status).toBe(200);
    expect(titles(response)).toEqual(["A pendente"]);
    expect(response.body.every((task) => !task.completed)).toBe(true);
  });

  test.each(["?completed=yes", "?completed=1", "?completed=", "?completed=TRUE", "?completed=true&completed=false"])(
    "retorna 400 em JSON para valor inválido (%s)",
    async (query) => {
      const response = await list(tokenA, query);

      expect(response.status).toBe(400);
      expect(response.headers["content-type"]).toMatch(/json/);
      expect(response.body).toEqual({
        error: 'O filtro "completed" deve ser "true" ou "false"',
      });
    },
  );

  test("retorna 401 sem token", async () => {
    const response = await request(app).get("/tasks?completed=true");

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ error: expect.any(String) });
  });

  test("retorna 401 com token inválido", async () => {
    const response = await list("token-invalido", "?completed=false");

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ error: expect.any(String) });
  });

  test("isola os filtros por usuário", async () => {
    const doneB = await list(tokenB, "?completed=true");
    const pendingB = await list(tokenB, "?completed=false");

    expect(titles(doneB)).toEqual(["B concluída"]);
    expect(titles(pendingB)).toEqual(["B pendente"]);
  });
});

