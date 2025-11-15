const db = require("../config/database");

const getHomePage = async (req, res) => {
    try {
        // Запрос: получить 3 последние ДОБАВЛЕННЫЕ миссии
        // Сортировка по id_mission DESC гарантирует, что новые записи будут сверху
        const sql = `
            SELECT m.*, c.city_name 
            FROM mission m
            LEFT JOIN city c ON m.city = c.city_id
            ORDER BY m.id_mission DESC
            LIMIT 3
        `;
        const [recentMissions] = await db.query(sql);

        // Рендерим главную страницу и передаем миссии
        res.render("index", {
            recentMissions: recentMissions,
            user: req.session.user || null
        });

    } catch (error) {
        console.error("Erreur home page:", error);
        // Если ошибка, показываем страницу без миссий
        res.render("index", { recentMissions: [], user: req.session.user || null });
    }
};

module.exports = { getHomePage };