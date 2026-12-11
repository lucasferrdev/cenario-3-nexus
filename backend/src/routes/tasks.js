const express = require("express");
const taskService = require("../services/taskService");
const taskRepository = require("../data/taskRepository");

const router = express.Router();

router.post("/", async (req, res, next) => {
  try {
    const input = taskService.validateCreate(req.body);
    const task = await taskRepository.createTask(req.user.id, input);
    res.status(201).json(task);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
