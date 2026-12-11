const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const database = require("../data/database");

function createError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function normalizeEmail(email) {
  return typeof email === "string" ? email.trim().toLowerCase() : "";
}

function validateRegistration(input = {}) {
  const name = typeof input.name === "string" ? input.name.trim() : "";
  const email = normalizeEmail(input.email);
  const password =
    typeof input.password === "string" ? input.password : "";

  if (!name) {
    throw createError(400, "O nome é obrigatório");
  }

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw createError(400, "Informe um e-mail válido");
  }

  if (password.length < 6) {
    throw createError(400, "A senha deve ter pelo menos 6 caracteres");
  }

  return { name, email, password };
}

function validateLogin(input = {}) {
  const email = normalizeEmail(input.email);
  const password =
    typeof input.password === "string" ? input.password : "";

  if (!email || !password) {
    throw createError(400, "E-mail e senha são obrigatórios");
  }

  return { email, password };
}

async function hashPassword(password) {
  return bcrypt.hash(password, 12);
}

async function comparePassword(password, passwordHash) {
  return bcrypt.compare(password, passwordHash);
}

async function findByEmail(email) {
  return database.get(
    "SELECT id, name, email, password_hash AS passwordHash, created_at AS createdAt FROM users WHERE email = ?",
    [normalizeEmail(email)],
  );
}

async function createUser({ name, email, password }) {
  const passwordHash = await hashPassword(password);
  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();

  await database.run(
    "INSERT INTO users (id, name, email, password_hash, created_at) VALUES (?, ?, ?, ?, ?)",
    [id, name, email, passwordHash, createdAt],
  );

  return { id, name, email, createdAt };
}

module.exports = {
  validateRegistration,
  validateLogin,
  hashPassword,
  comparePassword,
  findByEmail,
  createUser,
};
