const fs = require("fs");
const path = require("path");
const os = require("os");
const database = require("../src/data/database");
const repository = require("../src/data/taskRepository");

describe("taskRepository", () => {
  let directory;

  beforeEach(async () => {
    directory = fs.mkdtempSync(path.join(os.tmpdir(), "nexus-task-repo-"));
    process.env.DATABASE_FILE = path.join(directory, "test.db");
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
  });

  afterEach(async () => {
    await database.closeDatabase();
    fs.rmSync(directory, { recursive: true, force: true });
    delete process.env.DATABASE_FILE;
  });

  test("isola tarefas por usuário", async () => {
    const taskA = await repository.createTask("user-a", {
      title: "Tarefa A",
      description: "",
    });
    await repository.createTask("user-b", {
      title: "Tarefa B",
      description: "",
    });

    expect(await repository.listTasks("user-a")).toHaveLength(1);
    expect(await repository.getTaskById("user-b", taskA.id)).toBeUndefined();
    expect(await repository.updateTask("user-b", taskA.id, { title: "X" })).toBeUndefined();
    expect(await repository.deleteTask("user-b", taskA.id)).toBe(false);
  });

  test("atualiza campos e updatedAt", async () => {
    const task = await repository.createTask("user-a", {
      title: "Original",
      description: "",
    });
    const updated = await repository.updateTask("user-a", task.id, {
      title: "Atualizada",
      completed: true,
    });

    expect(updated.title).toBe("Atualizada");
    expect(updated.completed).toBe(true);
    expect(updated.updatedAt).not.toBe(task.updatedAt);
  });

  test("filtra por completed junto com o usuário", async () => {
    const pendingA = await repository.createTask("user-a", {
      title: "Pendente A",
      description: "",
    });
    const doneA = await repository.createTask("user-a", {
      title: "Concluída A",
      description: "",
    });
    await repository.updateTask("user-a", doneA.id, { completed: true });
    const doneB = await repository.createTask("user-b", {
      title: "Concluída B",
      description: "",
    });
    await repository.updateTask("user-b", doneB.id, { completed: true });
    await repository.createTask("user-b", {
      title: "Pendente B",
      description: "",
    });

    const all = await repository.listTasks("user-a");
    const done = await repository.listTasks("user-a", true);
    const pending = await repository.listTasks("user-a", false);

    expect(all.map((task) => task.id).sort()).toEqual(
      [pendingA.id, doneA.id].sort(),
    );
    expect(done.map((task) => task.id)).toEqual([doneA.id]);
    expect(pending.map((task) => task.id)).toEqual([pendingA.id]);
  });
});
