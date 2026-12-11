const express = require("express");
const jwt = require("jsonwebtoken");
const request = require("supertest");
const authenticateToken = require("../src/middleware/auth");

const app = express();
app.get("/protected", authenticateToken, (req, res) => {
  res.json({ userId: req.user.id });
});

describe("authenticateToken", () => {
  beforeAll(() => {
    process.env.JWT_SECRET = "test-secret";
  });

  afterAll(() => {
    delete process.env.JWT_SECRET;
  });

  test("retorna 401 sem token", async () => {
    const response = await request(app).get("/protected");

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ error: "Autenticação necessária" });
  });

  test("retorna 401 para token inválido", async () => {
    const response = await request(app)
      .get("/protected")
      .set("Authorization", "Bearer token-invalido");

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ error: "Token inválido" });
  });

  test("define o usuário autenticado para token válido", async () => {
    const token = jwt.sign(
      { sub: "user-1", email: "maria@example.com" },
      process.env.JWT_SECRET,
    );
    const response = await request(app)
      .get("/protected")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ userId: "user-1" });
  });
});
