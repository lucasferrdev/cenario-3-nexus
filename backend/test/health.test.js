const request = require("supertest");
const app = require("../src/app");

describe("GET /health", () => {
  test("responde 200 em JSON com status ok", async () => {
    const response = await request(app).get("/health");

    expect(response.status).toBe(200);
    expect(response.headers["content-type"]).toMatch(/application\/json/);
    expect(response.body).toEqual({ status: "ok" });
  });

  test("não exige autenticação", async () => {
    const response = await request(app).get("/health");

    expect(response.status).not.toBe(401);
    expect(response.body).not.toHaveProperty("error");
  });

  test("ignora um token inválido", async () => {
    const response = await request(app)
      .get("/health")
      .set("Authorization", "Bearer token-invalido");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: "ok" });
  });
});
