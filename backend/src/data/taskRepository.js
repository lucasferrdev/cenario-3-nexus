const crypto = require("crypto");
const database = require("./database");

function mapTask(row) {
  if (!row) {
    return undefined;
  }

  return {
    id: row.id,
    title: row.title,
    description: row.description,
    completed: Boolean(row.completed),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function createTask(userId, input) {
  const id = crypto.randomUUID();
  const timestamp = new Date().toISOString();

  await database.run(
    `INSERT INTO tasks (
      id, user_id, title, description, completed, created_at, updated_at
    ) VALUES (?, ?, ?, ?, 0, ?, ?)`,
    [id, userId, input.title, input.description || "", timestamp, timestamp],
  );

  return getTaskById(userId, id);
}

// completed: undefined lista todas; true/false filtra junto com o user_id.
async function listTasks(userId, completed) {
  const params = [userId];
  let sql = "SELECT * FROM tasks WHERE user_id = ?";

  if (typeof completed === "boolean") {
    sql += " AND completed = ?";
    params.push(completed ? 1 : 0);
  }

  sql += " ORDER BY created_at DESC";
  const rows = await database.all(sql, params);
  return rows.map(mapTask);
}

async function getTaskById(userId, id) {
  const row = await database.get(
    "SELECT * FROM tasks WHERE id = ? AND user_id = ?",
    [id, userId],
  );
  return mapTask(row);
}

async function updateTask(userId, id, changes) {
  const existing = await getTaskById(userId, id);
  if (!existing) {
    return undefined;
  }

  const fields = [];
  const params = [];

  if (Object.hasOwn(changes, "title")) {
    fields.push("title = ?");
    params.push(changes.title);
  }
  if (Object.hasOwn(changes, "description")) {
    fields.push("description = ?");
    params.push(changes.description);
  }
  if (Object.hasOwn(changes, "completed")) {
    fields.push("completed = ?");
    params.push(changes.completed ? 1 : 0);
  }

  fields.push("updated_at = ?");
  const nextTimestamp = Math.max(
    Date.now(),
    Date.parse(existing.updatedAt) + 1,
  );
  params.push(new Date(nextTimestamp).toISOString());
  params.push(id, userId);

  const result = await database.run(
    `UPDATE tasks SET ${fields.join(", ")} WHERE id = ? AND user_id = ?`,
    params,
  );

  if (result.changes === 0) {
    return undefined;
  }

  return getTaskById(userId, id);
}

async function deleteTask(userId, id) {
  const result = await database.run(
    "DELETE FROM tasks WHERE id = ? AND user_id = ?",
    [id, userId],
  );
  return result.changes > 0;
}

module.exports = {
  createTask,
  listTasks,
  getTaskById,
  updateTask,
  deleteTask,
};
