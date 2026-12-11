const fs = require("fs");
const path = require("path");
const os = require("os");
const request = require("supertest");
const database = require("../src/data/database");
const authService = require("../src/services/authService");

describe("POST /auth/login sem cadastro prévio no processo", () => {
  let directory;

  beforeEach(async () => {
    directory = fs.mkdtempSync(path.join(os.tmpdir(), "nexus-auth-login-"));
    process.env.DATABASE_FILE = path.join(directory, "test.db");
    process.env.JWT_SECRET = "test-secret";
    await database.closeDatabase();
    await authService.createUser({
      name: "Maria",
      email: "maria@example.com",
      password: "senha123",
    });
  });

  afterEach(async () => {
    await database.closeDatabase();
    fs.rmSync(directory, { recursive: true, force: true });
    delete process.env.DATABASE_FILE;
    delete process.env.JWT_SECRET;
  });

  test("entra com usuário já existente no banco", async () => {
    const app = require("../src/app");

    const response = await request(app).post("/auth/login").send({
      email: "maria@example.com",
      password: "senha123",
    });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ token: expect.any(String) });
  });
});
