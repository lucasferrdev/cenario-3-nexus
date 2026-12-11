const fs = require("fs");
const path = require("path");
const os = require("os");
const request = require("supertest");
const app = require("../src/app");
const database = require("../src/data/database");

describe("POST /auth/register", () => {
  let directory;

  beforeEach(async () => {
    directory = fs.mkdtempSync(path.join(os.tmpdir(), "nexus-auth-route-"));
    process.env.DATABASE_FILE = path.join(directory, "test.db");
    process.env.JWT_SECRET = "test-secret";
    await database.closeDatabase();
  });

  afterEach(async () => {
    await database.closeDatabase();
    fs.rmSync(directory, { recursive: true, force: true });
    delete process.env.DATABASE_FILE;
    delete process.env.JWT_SECRET;
  });

  test("cria usuário válido sem retornar a senha", async () => {
    const response = await request(app).post("/auth/register").send({
      name: "Maria",
      email: "maria@example.com",
      password: "senha123",
    });

    expect(response.status).toBe(201);
    expect(response.body).toEqual({
      id: expect.any(String),
      name: "Maria",
      email: "maria@example.com",
    });
    expect(response.body.password).toBeUndefined();
  });

  test("retorna 400 para dados inválidos", async () => {
    const response = await request(app).post("/auth/register").send({
      name: "",
      email: "invalido",
      password: "123",
    });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: "O nome é obrigatório" });
  });

  test("retorna 409 para e-mail já cadastrado", async () => {
    const payload = {
      name: "Maria",
      email: "maria@example.com",
      password: "senha123",
    };

    await request(app).post("/auth/register").send(payload);
    const response = await request(app).post("/auth/register").send(payload);

    expect(response.status).toBe(409);
    expect(response.body).toEqual({
      error: "Este e-mail já está cadastrado",
    });
  });

  test("retorna token para credenciais válidas", async () => {
    await request(app).post("/auth/register").send({
      name: "Maria",
      email: "maria@example.com",
      password: "senha123",
    });

    const response = await request(app).post("/auth/login").send({
      email: "maria@example.com",
      password: "senha123",
    });

    expect(response.status).toBe(200);
    expect(response.body.token).toEqual(expect.any(String));
  });

  test("retorna 401 genérico para credenciais inválidas", async () => {
    await request(app).post("/auth/register").send({
      name: "Maria",
      email: "maria@example.com",
      password: "senha123",
    });

    const response = await request(app).post("/auth/login").send({
      email: "maria@example.com",
      password: "senha-incorreta",
    });

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      error: "E-mail ou senha incorretos",
    });
  });
});
