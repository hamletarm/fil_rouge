const express = require("express");
const router = express.Router();

// ИЗМЕНЕНИЕ: Импортируем новые функции, которые нам понадобятся
const {
    getAllMissions,
    getMissionById,
    getCreateMissionPage, // <-- ДОБАВЛЕНО: для отображения формы создания
    createMission,
    getEditMissionPage,   // <-- ДОБАВЛЕНО: для отображения формы редактирования
    updateMission,        // <-- ДОБАЛЕНО: для сохранения изменений
    deleteMission
} = require("../controller/missions.controller");


// --- Маршруты для чтения данных (Read) ---

// GET /missions - Показать все миссии (с фильтрами)
router.get("/", getAllMissions);

// GET /missions/123 - Показать детальную страницу одной миссии
router.get("/:id", getMissionById);


// --- Маршруты для создания миссий (Create) ---

// GET /missions/create - Показать HTML-форму для создания новой миссии
router.get("/create", getCreateMissionPage); 

// POST /missions/create - Принять данные из формы и создать миссию в БД
router.post("/create", createMission);


// --- Маршруты для редактирования миссий (Update) ---

// GET /missions/123/edit - Показать HTML-форму для редактирования существующей миссии
router.get("/:id/edit", getEditMissionPage);

// POST /missions/123/edit - Принять данные из формы и обновить миссию в БД
router.post("/:id/edit", updateMission);


// --- Маршрут для удаления миссий (Delete) ---

// POST /missions/delete/123 - Удалить миссию из БД
router.post("/delete/:id", deleteMission);


module.exports = router;