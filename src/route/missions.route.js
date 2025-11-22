// Définition des routes pour la gestion et l'affichage des missions de bénévolat
// Associe les requêtes HTTP aux contrôleurs correspondants selon le modèle MVC
const router = require("express").Router();
const {
    getAllMissions,
    getMissionById,
    getCreateMissionPage,
    createMission,
    getEditMissionPage,
    updateMission,
    deleteMission,
    applyToMission,
    approveApplication 
} = require("../controller/missions.controller");

// 1. ИМПОРТИРУЕМ НАШИ MIDDLEWARE
const { requireAuth, requireAdmin } = require('../middleware/auth.middleware');


// ============================================================
// 🚨 ВАЖНО: Маршруты "create" должны быть ВЫШЕ, чем "/:id"
// ============================================================

// --- Маршруты для создания миссий (Create) [АДМИН] ---
// Сначала проверяем этот маршрут. Если это не "/create", идем дальше.
router.get("/create", requireAuth, requireAdmin, getCreateMissionPage); 
router.post("/create", requireAuth, requireAdmin, createMission); 


// --- Маршруты для чтения данных (Read) ---
router.get("/", getAllMissions);


// --- Маршруты для редактирования миссий (Update) [АДМИН] ---
router.get("/:id/edit", requireAuth, requireAdmin, getEditMissionPage); 
router.post("/:id/edit", requireAuth, requireAdmin, updateMission); 


// --- Маршрут для удаления миссий (Delete) [АДМИН] ---
router.post("/delete/:id", requireAuth, requireAdmin, deleteMission); 


// --- Маршрут для подачи заявки [ОБЫЧНЫЙ USER] ---
router.post("/:id/apply", requireAuth, applyToMission);


// --- Маршрут для подтверждения заявки [АДМИН] ---
// :id здесь - это id_partiel из таблицы participation
router.post(
  "/participation/:id/approve", 
  requireAuth, 
  requireAdmin, 
  approveApplication
);


// --- Маршрут для одной миссии (Read by ID) ---
// 🚨 ЭТОТ МАРШРУТ ДОЛЖЕН БЫТЬ ПОСЛЕДНИМ СРЕДИ GET-ЗАПРОСОВ!
// Он ловит всё, что не подошло выше (например, id = 1, 2, 3...)
router.get("/:id", getMissionById);


module.exports = router;