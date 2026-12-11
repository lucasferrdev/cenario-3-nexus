function createError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function validateCreate(input = {}) {
  const title =
    typeof input.title === "string" ? input.title.trim() : "";
  const description =
    input.description === undefined ? "" : input.description;

  if (!title || title.length > 100) {
    throw createError(
      400,
      "O título é obrigatório e deve ter até 100 caracteres",
    );
  }

  if (typeof description !== "string") {
    throw createError(400, "A descrição deve ser texto");
  }

  return { title, description };
}

function validateUpdate(input = {}) {
  const allowed = ["title", "description", "completed"];
  const unknown = Object.keys(input).filter(
    (key) => !allowed.includes(key),
  );

  if (unknown.length > 0) {
    throw createError(400, "Contém campos não permitidos");
  }

  if (Object.keys(input).length === 0) {
    throw createError(400, "Informe ao menos um campo para atualizar");
  }

  const changes = {};

  if (Object.hasOwn(input, "title")) {
    if (
      typeof input.title !== "string" ||
      input.title.trim().length === 0 ||
      input.title.trim().length > 100
    ) {
      throw createError(
        400,
        "O título é obrigatório e deve ter até 100 caracteres",
      );
    }
    changes.title = input.title.trim();
  }

  if (Object.hasOwn(input, "description")) {
    if (typeof input.description !== "string") {
      throw createError(400, "A descrição deve ser texto");
    }
    changes.description = input.description;
  }

  if (Object.hasOwn(input, "completed")) {
    if (typeof input.completed !== "boolean") {
      throw createError(400, "Concluída deve ser verdadeiro ou falso");
    }
    changes.completed = input.completed;
  }

  return changes;
}

function validateCompletedFilter(value) {
  if (value === undefined) {
    return undefined;
  }

  if (value === "true") {
    return true;
  }

  if (value === "false") {
    return false;
  }

  throw createError(
    400,
    'O filtro "completed" deve ser "true" ou "false"',
  );
}

module.exports = {
  validateCreate,
  validateUpdate,
  validateCompletedFilter,
};
