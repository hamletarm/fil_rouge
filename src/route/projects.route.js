// Файл: src/route/projects.route.js

const express = require("express");
const router = express.Router();
const { getProjectsPage } = require("../controller/projects.controller.js");

// GET /projects - Показать главную страницу проектов
router.get("/", getProjectsPage);

// В будущем здесь можно добавить маршруты для отдельных проектов, например:
// router.get("/:id", getProjectById);

module.exports = router;