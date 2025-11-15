const db = require("../config/database");

const getUserProfile = async (req, res) => {
    // 1. Проверка авторизации
    if (!req.session.user) {
        return res.redirect("/auth/signin");
    }

    const userId = req.session.user.id;

    // --- ПРОВЕРКА: ЯВЛЯЕТСЯ ЛИ ПОЛЬЗОВАТЕЛЬ АДМИНОМ? ---
    // Приводим к строке и нижнему регистру для надежности сравнения
    const userRole = req.session.user.role ? req.session.user.role.toString().toLowerCase() : '';
    const isAdmin = (userRole === 'admin' || userRole === '1');

    try {
        // 2. ЗАПРОС 1: Миссии пользователя (для всех)
        const sqlMissions = `
            SELECT m.*, p.valid AS status_validation, p.id_partiel
            FROM participation p
            JOIN mission m ON p.id_mission = m.id_mission
            WHERE p.id_user = ?
            ORDER BY m.date_mission DESC
        `;
        const [myMissions] = await db.query(sqlMissions, [userId]);

        // 3. ЗАПРОС 2: Сообщения из контактов (ТОЛЬКО ДЛЯ АДМИНА)
        let messages = [];
        if (isAdmin) {
            // Берем все сообщения, новые сверху
            const [rows] = await db.query("SELECT * FROM contact_message ORDER BY created_at DESC");
            messages = rows;
        }

        // 4. Отправляем ВСЕ данные в шаблон 'profile.ejs'
        res.render("profile", { 
            user: req.session.user, 
            myMissions: myMissions,
            messages: messages, // <-- Передаем сообщения (будет пустой массив, если не админ)
            isAdmin: isAdmin    // <-- Передаем флаг, чтобы EJS знал, показывать блок или нет
        });

    } catch (error) {
        console.error("Erreur récupération profil:", error);
        res.status(500).send("Erreur serveur lors du chargement du profil");
    }
};

module.exports = {
    getUserProfile
};