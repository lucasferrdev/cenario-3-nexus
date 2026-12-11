const fs = require("fs");
const path = require("path");
const os = require("os");
const database = require("../src/data/database");
const authService = require("../src/services/authService");

describe("authService", () => {
  let directory;

  beforeEach(async () => {
    directory = fs.mkdtempSync(path.join(os.tmpdir(), "nexus-auth-"));
    process.env.DATABASE_FILE = path.join(directory, "test.db");
    await database.closeDatabase();
  });

  afterEach(async () => {
    await database.closeDatabase();
    fs.rmSync(directory, { recursive: true, force: true });
    delete process.env.DATABASE_FILE;
  });

  test("valida cadastro e gera hash diferente da senha", async () => {
    const input = authService.validateRegistration({
      name: " Maria ",
      email: " MARIA@example.com ",
      password: "senha123",
    });

    expect(input).toEqual({
      name: "Maria",
      email: "maria@example.com",
      password: "senha123",
    });

    const hash = await authService.hashPassword(input.password);
    expect(hash).not.toBe(input.password);
    await expect(
      authService.comparePassword(input.password, hash),
    ).resolves.toBe(true);
  });

  test("rejeita dados de cadastro inválidos", () => {
    expect(() =>
      authService.validateRegistration({
        name: "",
        email: "invalido",
        password: "123",
      }),
    ).toThrow("O nome é obrigatório");

    expect(() =>
      authService.validateRegistration({
        name: "Maria",
        email: "invalido",
        password: "123456",
      }),
    ).toThrow("Informe um e-mail válido");

    expect(() =>
      authService.validateRegistration({
        name: "Maria",
        email: "maria@example.com",
        password: "123",
      }),
    ).toThrow("A senha deve ter pelo menos 6 caracteres");
  });

  test("cria e encontra usuário por e-mail", async () => {
    const user = await authService.createUser({
      name: "Maria",
      email: "maria@example.com",
      password: "senha123",
    });

    const found = await authService.findByEmail("MARIA@example.com");
    expect(found.id).toBe(user.id);
    expect(found.name).toBe("Maria");
    expect(found.passwordHash).not.toBe("senha123");
  });
});
