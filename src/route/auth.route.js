const express = require("express");

// 1. Импортируем все функции (включая новую getCreateAdminForm)
const { 
    signUp, 
    signIn, 
    logout, 
    signin2, 
    getSignUpPage,
    createAdmin,       // Логика создания
    getCreateAdminForm // <-- НОВАЯ ФУНКЦИЯ: Показать форму
} = require("../controller/auth.controller.js"); 

const router = express.Router();


// --- Публичные маршруты (доступны всем) ---
router.get("/signup", getSignUpPage); 
router.post("/signup", signUp); 
router.get("/signin", signin2);
router.post("/signin", signIn);
router.get("/logout", logout);


// --- Маршруты ТОЛЬКО для Админа ---
// (Внимание: доступ к ним проверяется внутри контроллера)

// 1. Показать страницу с формой "Создать админа" (GET)
router.get("/admin/create", getCreateAdminForm);

// 2. Обработать нажатие кнопки "Создать" (POST)
router.post("/admin/create", createAdmin); 

module.exports = router;