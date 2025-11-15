const express = require("express");
const router = express.Router();

// Импортируем наш контроллер
const userController = require("../controller/user.ctrl");

// Маршрут: /user/profile
// Логика теперь лежит внутри userController.getUserProfile
router.get("/profile", userController.getUserProfile);

module.exports = router;