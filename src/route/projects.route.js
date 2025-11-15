const express = require("express");
const router = express.Router();

// Импортируем наш обновленный контроллер
const projectsController = require("../controller/projects.controller");

console.log("🔍 ЧТО ВНУТРИ КОНТРОЛЛЕРА?", projectsController);
// 1. Главная страница (Список всех проектов)
// Вызывает функцию getAllProjects, которая берет данные из БД
router.get("/", projectsController.getAllProjects);

// 2. Страница деталей (Один проект по ID)
// Например: /projects/1, /projects/5
router.get("/:id", projectsController.getProjectById);

module.exports = router;