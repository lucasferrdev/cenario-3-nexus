const express = require("express");
const authService = require("../services/authService");

const router = express.Router();

router.post("/register", async (req, res, next) => {
  try {
    const input = authService.validateRegistration(req.body);
    const existing = await authService.findByEmail(input.email);

    if (existing) {
      const error = new Error("Este e-mail já está cadastrado");
      error.status = 409;
      throw error;
    }

    const user = await authService.createUser(input);
    res.status(201).json({
      id: user.id,
      name: user.name,
      email: user.email,
    });
  } catch (error) {
    if (
      error.code === "SQLITE_CONSTRAINT_UNIQUE" ||
      (error.message && error.message.includes("UNIQUE constraint failed"))
    ) {
      error.status = 409;
      error.message = "Este e-mail já está cadastrado";
    }

    next(error);
  }
});

module.exports = router;
