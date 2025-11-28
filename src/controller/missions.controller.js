const db = require("../config/database");

/**
 * RÉSOLU : La fonction utilise les bons noms de colonnes.
 * AJOUTÉ : Transmet 'user' au template EJS.
 * AJOUTÉ : JOIN avec 'city' pour obtenir 'city_name'.
 */
const getAllMissions = async (req, res) => {
    try {
        const { search, city, category } = req.query;

        // ↓↓↓ ВОТ ИСПРАВЛЕНИЕ: Добавлен JOIN с таблицей 'city' ↓↓↓
        let sql = `
            SELECT m.*, c.city_name 
            FROM mission m
            LEFT JOIN city c ON m.city = c.city_id
            WHERE 1=1
        `;
        const params = [];

        if (search) {
            sql += " AND m.title LIKE ?";
            params.push(`%${search}%`);
        }

        if (city) {
            sql += " AND m.city = ?";
            params.push(city);
        }

        if (category) {
            sql += " AND m.category = ?";
            params.push(category);
        }

        sql += " ORDER BY m.date_mission DESC";

        const [missions] = await db.query(sql, params);

        res.render("missions", {
            missions: missions,
            filters: { search, city, category },
            user: req.session.user || null 
        });

    } catch (error) {
        console.error("Erreur lors de la récupération de la liste des missions :", error);
        res.status(500).render("error", { message: "Erreur lors du chargement des missions." });
    }
};

// ---------------------------------------------------------------
//  ↓↓↓ CETTE FONCTION EST MISE À JOUR (CORRECTION 'Admin') ↓↓↓
// ---------------------------------------------------------------
const getMissionById = async (req, res) => {
    const { id } = req.params;
    let participations = []; // Tableau vide par défaut

    try {
        // 1. Obtenir la mission
        const [rows] = await db.query("SELECT * FROM mission WHERE id_mission = ?", [id]);
        if (rows.length === 0) {
            return res.status(404).render("error", { message: "Mission non trouvée." });
        }
        
        const mission = rows[0];

        // 2. Si l'admin est connecté, obtenir la liste des candidatures
        if (req.session.user && req.session.user.role && req.session.user.role.toLowerCase() === 'admin') {
            const sql = `
                SELECT p.id_partiel, p.valid, u.name, u.surname 
                FROM participation p 
                JOIN user u ON p.id_user = u.id_user 
                WHERE p.id_mission = ?
                ORDER BY p.valid ASC, u.surname ASC
            `;
            const [p_rows] = await db.query(sql, [id]);
            participations = p_rows;
        }

        // 3. Rendre la page en passant la mission, l'utilisateur et les candidatures
        res.render("mission_detail", {
            mission: mission,
            user: req.session.user || null,
            participations: participations // <-- PASSER LA LISTE DES CANDIDATURES
        });
    } catch (error) {
        console.error("Erreur lors de la récupération de la mission :", error);
        res.status(500).render("error", { message: "Erreur serveur." });
    }
};

// ---------------------------------------------------------------
//  ↓↓↓ CETTE FONCTION EST MISE À JOUR (Charge les villes/catégories) ↓↓↓
// ---------------------------------------------------------------
const getCreateMissionPage = async (req, res) => {
    try {
        // Charger les listes pour le formulaire de création
        const [citiesData, categoriesData] = await Promise.all([
            db.query("SELECT * FROM city ORDER BY city_name ASC"),
            db.query("SELECT * FROM category ORDER BY category_name ASC")
        ]);

        res.render("create_mission_form", {
            user: req.session.user || null,
            allCities: citiesData[0],       // <-- AJOUTÉ : Liste des villes
            allCategories: categoriesData[0]  // <-- AJOUTÉ : Liste des catégories
        });
    } catch (error) {
        console.error("Erreur lors du chargement du formulaire de création :", error);
        res.status(500).render("error", { message: "Erreur serveur." });
    }
};

/**
 * RÉSOLU : Utilise les bons noms de champs.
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
        console.error("Erreur lors de la création de la mission :", error);
        res.status(500).render("error", { message: "Erreur lors de la création de la mission." });
    }
};

// ---------------------------------------------------------------
//  ↓↓↓ CETTE FONCTION EST MISE À JOUR (Charge les villes/catégories) ↓↓↓
// ---------------------------------------------------------------
const getEditMissionPage = async (req, res) => {
    const { id } = req.params;
    try {
        // Charger toutes les données en parallèle
        const [missionData, citiesData, categoriesData] = await Promise.all([
            db.query("SELECT * FROM mission WHERE id_mission = ?", [id]),
            db.query("SELECT * FROM city ORDER BY city_name ASC"),
            db.query("SELECT * FROM category ORDER BY category_name ASC") // Assurez-vous d'avoir 'category_name'
        ]);

        // 1. Vérifier la mission
        const missionRows = missionData[0];
        if (missionRows.length === 0) {
            return res.status(404).render("error", { message: "Mission à modifier non trouvée." });
        }
        
        const mission = missionRows[0];
        const allCities = citiesData[0];
        const allCategories = categoriesData[0];

        // 2. Passer toutes les données à EJS
        res.render("edit_mission_form", {
            mission: mission,
            allCities: allCities,       // <-- AJOUTÉ : Liste des villes
            allCategories: allCategories, // <-- AJOUTÉ : Liste des catégories
            user: req.session.user || null
        });
        
    } catch (error) {
        console.error("Erreur lors de la récupération de la mission pour édition :", error);
        res.status(500).render("error", { message: "Erreur serveur." });
    }
};

/**
 * RÉSOLU : Utilise les bons noms de champs.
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
        console.error("Erreur lors de la mise à jour de la mission :", error);
        res.status(500).render("error", { message: "Erreur lors de la mise à jour de la mission." });
    }
};

/**
 * RÉSOLU : 'mission_id' remplacé par 'id_mission'
 */
const deleteMission = async (req, res) => {
    const { id } = req.params;
    try {
        // D'abord, supprimer les participations liées pour éviter les erreurs de clé étrangère
        await db.query("DELETE FROM participation WHERE id_mission = ?", [id]);
        // Ensuite, supprimer la mission elle-même
        await db.query("DELETE FROM mission WHERE id_mission = ?", [id]);
        res.redirect("/missions");
    } catch (error) {
        console.error("Erreur lors de la suppression de la mission :", error);
        res.status(500).render("error", { message: "Erreur lors de la suppression de la mission." });
    }
};


// ---------------------------------------------------------------
//  ↓↓↓ FONCTION POUR POSTULER (POUR LES UTILISATEURS) ↓↓↓
// ---------------------------------------------------------------
const applyToMission = async (req, res) => {
    const missionId = req.params.id; // ID de la mission depuis l'URL
    const userId = req.session.user.id; // ID de l'utilisateur depuis la session

    try {
        // 1. Vérifier si l'utilisateur n'a pas déjà postulé
        const checkSql = "SELECT * FROM participation WHERE id_user = ? AND id_mission = ?";
        const [existing] = await db.query(checkSql, [userId, missionId]);

        if (existing.length > 0) {
            // Il a déjà postulé !
            console.log("L'utilisateur a déjà postulé à cette mission.");
            return res.redirect(`/missions/${missionId}`);
        }

        // 2. Sinon, créer une nouvelle candidature dans 'participation'
        const insertSql = "INSERT INTO participation (id_user, id_mission, valid) VALUES (?, ?, ?)";
        
        // 'valid: 0' signifie "en attente"
        await db.query(insertSql, [userId, missionId, 0]);
        
        console.log(`✅ Nouvelle candidature de l'utilisateur ${userId} pour la mission ${missionId}`);
        res.redirect(`/missions/${missionId}`);

    } catch (error) {
        console.error("Erreur lors de la candidature :", error);
        res.status(500).render("error", { message: "Erreur lors de la candidature." });
    }
};


// ---------------------------------------------------------------
//  ↓↓↓ NOUVELLE FONCTION POUR APPROUVER (CORRECTION REDIRECT) ↓↓↓
// ---------------------------------------------------------------
const approveApplication = async (req, res) => {
    const participationId = req.params.id; // C'est id_partiel

    try {
        // 1. D'ABORD, trouver à quelle mission (id_mission) cette candidature appartient
        const selectSql = "SELECT id_mission FROM participation WHERE id_partiel = ?";
        const [rows] = await db.query(selectSql, [participationId]);
        
        if (rows.length === 0) {
            return res.status(404).send("Candidature non trouvée");
        }
        const missionId = rows[0].id_mission; // Voici l'ID de la mission (ex: 1)

        // 2. ENSUITE, mettre à jour la candidature
        const updateSql = "UPDATE participation SET valid = 1 WHERE id_partiel = ?";
        await db.query(updateSql, [participationId]);

        console.log(`✅ Candidature ${participationId} approuvée par l'admin`);
        
        // 3. Rediriger vers la page de la mission, pas 'back'
        res.redirect(`/missions/${missionId}`); // <-- VOICI LA CORRECTION

    } catch (error) {
        console.error("Erreur lors de l'approbation de la candidature :", error);
        res.status(500).render("error", { message: "Erreur lors de l'approbation de la candidature." });
    }
};


// --- EXPORTS ---
module.exports = {
    getAllMissions,
    getMissionById, // <-- Cette fonction est MISE À JOUR
    getCreateMissionPage, // <-- Cette fonction est MISE À JOUR
    createMission,
    getEditMissionPage, // <-- Cette fonction est MISE À JOUR
    updateMission,
    deleteMission,
    applyToMission,
    approveApplication 
};