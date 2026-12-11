const fs = require("fs");
const path = require("path");
const os = require("os");

const database = require("../src/data/database");

describe("database", () => {
  let directory;
  let fileName;

  beforeEach(async () => {
    directory = fs.mkdtempSync(path.join(os.tmpdir(), "nexus-db-"));
    fileName = path.join(directory, "test.db");
    process.env.DATABASE_FILE = fileName;
    await database.closeDatabase();
  });

  afterEach(async () => {
    await database.closeDatabase();
    fs.rmSync(directory, { recursive: true, force: true });
    delete process.env.DATABASE_FILE;
  });

  test("cria a tabela users com email único", async () => {
    await database.initializeDatabase();
    await database.run(
      "INSERT INTO users (id, name, email, password_hash, created_at) VALUES (?, ?, ?, ?, ?)",
      ["1", "Maria", "maria@example.com", "hash", "2026-01-01"],
    );

    await expect(
      database.run(
        "INSERT INTO users (id, name, email, password_hash, created_at) VALUES (?, ?, ?, ?, ?)",
        ["2", "Outra", "maria@example.com", "hash", "2026-01-01"],
      ),
    ).rejects.toThrow();

    const row = await database.get("SELECT name FROM users WHERE email = ?", [
      "maria@example.com",
    ]);
    expect(row.name).toBe("Maria");
  });

  test("cria a tabela tasks com índices por usuário", async () => {
    await database.initializeDatabase();
    const table = await database.get(
      "SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'tasks'",
    );
    const indexes = await database.all(
      "SELECT name FROM sqlite_master WHERE type = 'index' AND tbl_name = 'tasks'",
    );

    expect(table.name).toBe("tasks");
    expect(indexes.map((index) => index.name)).toEqual(
      expect.arrayContaining([
        "idx_tasks_user_id",
        "idx_tasks_id_user_id",
      ]),
    );
  });

  test("cria o diretório do arquivo SQLite quando não existe", async () => {
    const nested = path.join(directory, "nested", "dir", "app.db");
    process.env.DATABASE_FILE = nested;

    await database.initializeDatabase();

    expect(fs.existsSync(nested)).toBe(true);
  });

  test("usa um caminho padrão persistente fora do diretório temporário", () => {
    delete process.env.DATABASE_FILE;

    const fileName = database.resolveDatabaseFile();

    expect(fileName).toBe(database.DEFAULT_DATABASE_FILE);
    expect(fileName.startsWith(os.tmpdir())).toBe(false);
    expect(fileName).toMatch(/backend[\\/]data[\\/]cenario-3-nexus\.db$/);
  });

  test("resolve DATABASE_FILE relativo a partir da raiz do projeto", () => {
    process.env.DATABASE_FILE = "./backend/data/outro.db";

    expect(database.resolveDatabaseFile()).toBe(
      path.join(__dirname, "..", "data", "outro.db"),
    );
  });
});
