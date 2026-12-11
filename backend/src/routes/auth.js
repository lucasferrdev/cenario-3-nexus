const express = require("express");
const jwt = require("jsonwebtoken");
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

    router.post("/login", async (req, res, next) => {
      try {
        const input = authService.validateLogin(req.body);
        const user = await authService.findByEmail(input.email);

        if (
          !user ||
          !(await authService.comparePassword(input.password, user.passwordHash))
        ) {
          const error = new Error("E-mail ou senha incorretos");
          error.status = 401;
          throw error;
        }

        if (!process.env.JWT_SECRET) {
          throw new Error("JWT_SECRET não configurado");
        }

        const token = jwt.sign(
          { sub: user.id, email: user.email },
          process.env.JWT_SECRET,
          { expiresIn: "2h" },
        );

        res.status(200).json({ token });
      } catch (error) {
        next(error);
      }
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
