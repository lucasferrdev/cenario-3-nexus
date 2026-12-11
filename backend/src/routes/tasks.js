const express = require("express");
const taskService = require("../services/taskService");
const taskRepository = require("../data/taskRepository");

const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const tasks = await taskRepository.listTasks(req.user.id);
    res.status(200).json(tasks);
  } catch (error) {
    next(error);
  }
});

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
