const db = require("../config/database");

// 1. Функция получения всех проектов
const getAllProjects = async (req, res) => {
    try {
        const [allProjects] = await db.query("SELECT * FROM project ORDER BY created_at DESC");
        
        const projectsEnCours = allProjects.filter(p => p.status === 'En cours');
        const projectsTermines = allProjects.filter(p => p.status === 'Terminé');

        res.render("projects", { 
            projectsEnCours: projectsEnCours, 
            projectsTermines: projectsTermines, 
            user: req.session.user || null
        });
    } catch (error) {
        console.error("Erreur getAllProjects:", error);
        res.status(500).send("Erreur serveur");
    }
};

// 2. Функция получения одного проекта
const getProjectById = async (req, res) => {
    const id = req.params.id;
    try {
        const [rows] = await db.query("SELECT * FROM project WHERE id_project = ?", [id]);
        
        if (rows.length === 0) {
            return res.redirect('/projects');
        }

        res.render("project_detail", { 
            project: rows[0],
            user: req.session.user || null
        });
    } catch (error) {
        console.error("Erreur getProjectById:", error);
        res.status(500).send("Erreur serveur");
    }
};

// !!! САМОЕ ВАЖНОЕ: ЭКСПОРТ ФУНКЦИЙ !!!
module.exports = {
    getAllProjects,
    getProjectById
};