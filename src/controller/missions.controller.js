const db = require("../config/database");

/**
 * ИСПРАВЛЕНО: Функция теперь использует правильные имена столбцов.
 */
const getAllMissions = async (req, res) => {
    try {
        const { search, city, category } = req.query;

        let sql = "SELECT * FROM mission WHERE 1=1";
        const params = [];

        if (search) {
            sql += " AND title LIKE ?"; 
            params.push(`%${search}%`);
        }

        if (city) {
            // ИСПРАВЛЕНО: 'city_id' заменено на 'city'
            sql += " AND city = ?";
            params.push(city);
        }

        if (category) {
            // ИСПРАВЛЕНО: 'category_id' заменено на 'category'
            sql += " AND category = ?";
            params.push(category);
        }

        // ИСПРАВЛЕНО: 'date_debut' заменено на 'date_mission'
        sql += " ORDER BY date_mission DESC";

        const [missions] = await db.query(sql, params);

        res.render("missions", {
            missions: missions,
            filters: { search, city, category }
        });

    } catch (error) {
        console.error("Ошибка при получении списка миссий:", error);
        res.status(500).render("error", { message: "Ошибка при загрузке миссий." });
    }
};

/**
 * ИСПРАВЛЕНО: 'mission_id' заменено на 'id_mission'
 */
const getMissionById = async (req, res) => {
    const { id } = req.params;
    try {
        const [rows] = await db.query("SELECT * FROM mission WHERE id_mission = ?", [id]);
        if (rows.length === 0) {
            return res.status(404).render("error", { message: "Миссия не найдена." });
        }
        res.render("mission_detail", { mission: rows[0] });
    } catch (error) {
        console.error("Ошибка при получении миссии:", error);
        res.status(500).render("error", { message: "Ошибка сервера." });
    }
};

const getCreateMissionPage = (req, res) => {
    res.render("create_mission_form");
};

/**
 * ИСПРАВЛЕНО: Используются правильные имена полей, убрано поле date_fin.
 */
const createMission = async (req, res) => {
    const { title, description, date_mission, location, image_url, city, category } = req.body;
    try {
        await db.query(
            "INSERT INTO mission (title, description, date_mission, location, image_url, city, category) VALUES (?, ?, ?, ?, ?, ?, ?)",
            [title, description, date_mission, location, image_url, city, category]
        );
        res.redirect("/missions");
    } catch (error) {
        console.error("Ошибка при создании миссии:", error);
        res.status(500).render("error", { message: "Ошибка при создании миссии." });
    }
};

const getEditMissionPage = async (req, res) => {
    const { id } = req.params;
    try {
        const [rows] = await db.query("SELECT * FROM mission WHERE id_mission = ?", [id]);
        if (rows.length === 0) {
            return res.status(404).render("error", { message: "Миссия для редактирования не найдена." });
        }
        res.render("edit_mission_form", { mission: rows[0] });
    } catch (error) {
        console.error("Ошибка при получении миссии для редактирования:", error);
        res.status(500).render("error", { message: "Ошибка сервера." });
    }
};

/**
 * ИСПРАВЛЕНО: Используются правильные имена полей, убрано поле date_fin.
 */
const updateMission = async (req, res) => {
    const { id } = req.params;
    const { title, description, date_mission, location, image_url, city, category } = req.body;
    try {
        await db.query(
            "UPDATE mission SET title = ?, description = ?, date_mission = ?, location = ?, image_url = ?, city = ?, category = ? WHERE id_mission = ?",
            [title, description, date_mission, location, image_url, city, category, id]
        );
        res.redirect(`/missions/${id}`);
    } catch (error) {
        console.error("Ошибка при обновлении миссии:", error);
        res.status(500).render("error", { message: "Ошибка при обновлении миссии." });
    }
};

/**
 * ИСПРАВЛЕНО: 'mission_id' заменено на 'id_mission'
 */
const deleteMission = async (req, res) => {
    const { id } = req.params;
    try {
        await db.query("DELETE FROM mission WHERE id_mission = ?", [id]);
        res.redirect("/missions");
    } catch (error) {
        console.error("Ошибка при удалении миссии:", error);
        res.status(500).render("error", { message: "Ошибка при удалении миссии." });
    }
};

module.exports = {
    getAllMissions,
    getMissionById,
    getCreateMissionPage,
    createMission,
    getEditMissionPage,
    updateMission,
    deleteMission
};