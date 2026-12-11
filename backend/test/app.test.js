const request = require("supertest");
const app = require("../src/app");

describe("configuração da API", () => {
  test("retorna erro JSON para rota inexistente", async () => {
    const response = await request(app).get("/rota-inexistente");

    expect(response.status).toBe(404);
    expect(response.headers["content-type"]).toMatch(/json/);
    expect(response.body).toEqual({ error: "Rota não encontrada" });
  });

  test("permite a origem configurada do frontend", async () => {
    const response = await request(app)
      .options("/rota-inexistente")
      .set("Origin", "http://localhost:5173")
      .set("Access-Control-Request-Method", "GET");

    expect(response.headers["access-control-allow-origin"]).toBe(
      "http://localhost:5173",
    );
    expect(response.headers["access-control-allow-credentials"]).toBe("true");
  });

  test("protege as rotas de tarefas", async () => {
    const response = await request(app).get("/tasks");

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ error: "Autenticação necessária" });
  });

  test("retorna erro JSON para corpo malformado", async () => {
    const response = await request(app)
      .post("/auth/login")
      .set("Content-Type", "application/json")
      .send("{invalido");

    expect(response.status).toBe(400);
    expect(response.headers["content-type"]).toMatch(/json/);
    expect(response.body).toEqual({
      error: "Corpo da requisição não é um JSON válido",
    });
  });
});
