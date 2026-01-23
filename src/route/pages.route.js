const express = require("express");
const router = express.Router();
const db = require("../config/database"); // <--- ВАЖНО: Импортируем подключение к БД

// 1. Маршрут для Карты сайта (Sitemap)
router.get("/sitemap", (req, res) => {
    res.render("sitemap", {
        user: req.session.user || null
    });
});

// Маршрут для страницы "О нас"
router.get("/about", (req, res) => {
    res.render("about"); // Это заставит сервер показать файл about.ejs
});

// 2. Маршрут для Юридической информации
router.get("/mentions-legales", (req, res) => {
    res.render("mentions_legales", {
        user: req.session.user || null
    });
});

// --- КОНТАКТЫ (Логика прямо здесь) ---

// А. Показать страницу контактов (GET)
router.get("/contact", (req, res) => {
    res.render("contact", {
        user: req.session.user || null,
        successMessage: null, // Передаем пустые сообщения при первом заходе
        errorMessage: null
    });
});

// Б. Обработать отправку формы (POST)
router.post("/contact", async (req, res) => {
    const { name, email, subject, message } = req.body;

    // Простая валидация: проверяем, что поля не пустые
    if (!name || !email || !message) {
        return res.render("contact", {
            user: req.session.user || null,
            successMessage: null,
            errorMessage: "Veuillez remplir tous les champs obligatoires."
        });
    }

    try {
        // Запрос к базе данных
        const sql = "INSERT INTO contact_message (name, email, subject, message) VALUES (?, ?, ?, ?)";
        
        // await ждет, пока база сохранит данные
        await db.query(sql, [name, email, subject || 'Sans sujet', message]);

        // Если всё прошло успешно, показываем зеленую галочку
        res.render("contact", {
            user: req.session.user || null,
            successMessage: "Votre message a bien été envoyé ! Nous vous répondrons bientôt.",
            errorMessage: null
        });

    } catch (error) {
        console.error("Erreur lors de l'envoi du message :", error);
        
        // Если ошибка базы данных, показываем ошибку пользователю
        res.render("contact", {
            user: req.session.user || null,
            successMessage: null,
            errorMessage: "Une erreur est survenue. Veuillez réessayer plus tard."
        });
    }
});

module.exports = router;