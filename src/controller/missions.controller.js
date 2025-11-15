const db = require("../config/database");

/**
 * 1. Получение всех миссий (AMÉLIORÉ / УЛУЧШЕНО)
 * Recherche dans Titre, Description, Lieu et Nom de la ville
 */
const getAllMissions = async (req, res) => {
    try {
        const { search, city, category } = req.query;

        let sql = `
            SELECT m.*, c.city_name 
            FROM mission m
            LEFT JOIN city c ON m.city = c.city_id
            WHERE 1=1
        `;
        const params = [];

        if (search) {
            sql += " AND (m.title LIKE ? OR m.description LIKE ? OR m.location LIKE ? OR c.city_name LIKE ?)";
            const term = `%${search}%`;
            params.push(term, term, term, term);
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

        
        const [cities] = await db.query("SELECT * FROM city ORDER BY city_name ASC");
        const [categories] = await db.query("SELECT * FROM category ORDER BY category_name ASC");

        res.render("missions", {
            missions: missions,
            filters: { search, city, category },
            allCities: cities,
            allCategories: categories,
            user: req.session.user || null 
        });

    } catch (error) {
        console.error("Erreur getAllMissions :", error);
        res.status(500).render("error", { message: "Erreur serveur." });
    }
};

/**
 * 2. Получение одной миссии
 * (Admin OU Créateur voient les candidats)
 */
const getMissionById = async (req, res) => {
    const { id } = req.params;
    let participations = [];

    try {
        const [rows] = await db.query("SELECT * FROM mission WHERE id_mission = ?", [id]);
        if (rows.length === 0) {
            return res.status(404).render("error", { message: "Mission non trouvée." });
        }
        
        const mission = rows[0];
        const currentUser = req.session.user;

        // Vérification des droits pour voir les candidats
        let canViewCandidates = false;
        if (currentUser) {
            const userRole = currentUser.role ? currentUser.role.toString().toLowerCase() : '';
            const isAdmin = (userRole === 'admin' || userRole === '1');
            const isCreator = (mission.creator_id === currentUser.id);

            if (isAdmin || isCreator) {
                canViewCandidates = true;
            }
        }

        if (canViewCandidates) {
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

        res.render("mission_detail", {
            mission: mission,
            user: currentUser || null,
            participations: participations
        });
    } catch (error) {
        console.error("Erreur getMissionById :", error);
        res.status(500).render("error", { message: "Erreur serveur." });
    }
};

/**
 * 3. Page de création
 */
const getCreateMissionPage = async (req, res) => {
    if (!req.session.user) return res.redirect('/auth/signin');

    try {
        const [citiesData, categoriesData] = await Promise.all([
            db.query("SELECT * FROM city ORDER BY city_name ASC"),
            db.query("SELECT * FROM category ORDER BY category_name ASC")
        ]);

        res.render("create_mission_form", {
            user: req.session.user,
            allCities: citiesData[0],       
            allCategories: categoriesData[0]
        });
    } catch (error) {
        console.error("Erreur form create :", error);
        res.status(500).render("error", { message: "Erreur serveur." });
    }
};

/**
 * 4. Créer une mission (INSERT)
 */
const createMission = async (req, res) => {
    const { title, description, date_mission, location, image_url, city, category } = req.body;
    
    const creatorId = req.session.user ? req.session.user.id : null; 

    if (!creatorId) {
        return res.status(403).render("error", { message: "Vous devez être connecté." });
    }

    try {
        await db.query(
            "INSERT INTO mission (title, description, date_mission, location, image_url, city, category, creator_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
            [title, description, date_mission, location, image_url, city, category, creatorId]
        );
        res.redirect("/missions");
    } catch (error) {
        console.error("Erreur createMission :", error);
        res.status(500).render("error", { message: "Erreur création mission." });
    }
};

/**
 * 5. Page d'édition
 */
const getEditMissionPage = async (req, res) => {
    const { id } = req.params;
    const currentUser = req.session.user;

    if (!currentUser) return res.redirect('/auth/signin');

    try {
        const [missionData, citiesData, categoriesData] = await Promise.all([
            db.query("SELECT * FROM mission WHERE id_mission = ?", [id]),
            db.query("SELECT * FROM city ORDER BY city_name ASC"),
            db.query("SELECT * FROM category ORDER BY category_name ASC") 
        ]);

        const missionRows = missionData[0];
        if (missionRows.length === 0) {
            return res.status(404).render("error", { message: "Mission non trouvée." });
        }
        
        const mission = missionRows[0];

        // SÉCURITÉ : Admin OU Créateur
        const userRole = currentUser.role ? currentUser.role.toString().toLowerCase() : '';
        const isAdmin = (userRole === 'admin' || userRole === '1');
        const isCreator = (mission.creator_id === currentUser.id);

        if (!isAdmin && !isCreator) {
            return res.status(403).render("error", { message: "Accès interdit." });
        }

        res.render("edit_mission_form", {
            mission: mission,
            allCities: citiesData[0],       
            allCategories: categoriesData[0], 
            user: currentUser
        });
        
    } catch (error) {
        console.error("Erreur getEditMissionPage :", error);
        res.status(500).render("error", { message: "Erreur serveur." });
    }
};

/**
 * 6. Mettre à jour (UPDATE)
 */
const updateMission = async (req, res) => {
    const { id } = req.params;
    const { title, description, date_mission, location, image_url, city, category } = req.body;
    const currentUser = req.session.user;

    if (!currentUser) return res.status(403).send("Non autorisé");

    try {
        const [rows] = await db.query("SELECT creator_id FROM mission WHERE id_mission = ?", [id]);
        if (rows.length === 0) return res.status(404).send("Mission introuvable");

        const mission = rows[0];
        const userRole = currentUser.role ? currentUser.role.toString().toLowerCase() : '';
        const isAdmin = (userRole === 'admin' || userRole === '1');
        const isCreator = (mission.creator_id === currentUser.id);

        if (!isAdmin && !isCreator) {
            return res.status(403).render("error", { message: "Action non autorisée." });
        }

        await db.query(
            "UPDATE mission SET title = ?, description = ?, date_mission = ?, location = ?, image_url = ?, city = ?, category = ? WHERE id_mission = ?",
            [title, description, date_mission, location, image_url, city, category, id]
        );
        res.redirect(`/missions/${id}`);
    } catch (error) {
        console.error("Erreur updateMission :", error);
        res.status(500).render("error", { message: "Erreur mise à jour." });
    }
};

/**
 * 7. Supprimer (DELETE)
 */
const deleteMission = async (req, res) => {
    const { id } = req.params;
    const currentUser = req.session.user;

    if (!currentUser) return res.status(403).send("Non autorisé");

    try {
        const [rows] = await db.query("SELECT creator_id FROM mission WHERE id_mission = ?", [id]);
        if (rows.length === 0) return res.status(404).send("Mission introuvable");

        const mission = rows[0];
        const userRole = currentUser.role ? currentUser.role.toString().toLowerCase() : '';
        const isAdmin = (userRole === 'admin' || userRole === '1');
        const isCreator = (mission.creator_id === currentUser.id);

        if (!isAdmin && !isCreator) {
            return res.status(403).render("error", { message: "Action non autorisée." });
        }

        await db.query("DELETE FROM participation WHERE id_mission = ?", [id]);
        await db.query("DELETE FROM mission WHERE id_mission = ?", [id]);
        
        res.redirect("/missions");
    } catch (error) {
        console.error("Erreur deleteMission :", error);
        res.status(500).render("error", { message: "Erreur suppression." });
    }
};

/**
 * 8. Postuler (USER)
 */
const applyToMission = async (req, res) => {
    const missionId = req.params.id; 
    const userId = req.session.user.id; 

    try {
        const checkSql = "SELECT * FROM participation WHERE id_user = ? AND id_mission = ?";
        const [existing] = await db.query(checkSql, [userId, missionId]);

        if (existing.length > 0) {
            return res.redirect(`/missions/${missionId}`);
        }

        const insertSql = "INSERT INTO participation (id_user, id_mission, valid) VALUES (?, ?, ?)";
        await db.query(insertSql, [userId, missionId, 0]);
        
        res.redirect(`/missions/${missionId}`);

    } catch (error) {
        console.error("Erreur applyToMission :", error);
        res.status(500).render("error", { message: "Erreur candidature." });
    }
};

/**
 * 9. Approuver (ADMIN ou CRÉATEUR)
 */
const approveApplication = async (req, res) => {
    const participationId = req.params.id; 
    const currentUser = req.session.user;

    if (!currentUser) return res.status(403).send("Non autorisé");

    try {
        const selectSql = `
            SELECT p.id_mission, m.creator_id 
            FROM participation p
            JOIN mission m ON p.id_mission = m.id_mission
            WHERE p.id_partiel = ?
        `;
        const [rows] = await db.query(selectSql, [participationId]);
        
        if (rows.length === 0) {
            return res.status(404).send("Candidature non trouvée");
        }

        const missionInfo = rows[0];
        const missionId = missionInfo.id_mission; 

        // SÉCURITÉ : Admin ou Créateur
        const userRole = currentUser.role ? currentUser.role.toString().toLowerCase() : '';
        const isAdmin = (userRole === 'admin' || userRole === '1');
        const isCreator = (missionInfo.creator_id === currentUser.id);

        if (!isAdmin && !isCreator) {
            return res.status(403).send("Vous n'avez pas le droit d'approuver pour cette mission.");
        }

        const updateSql = "UPDATE participation SET valid = 1 WHERE id_partiel = ?";
        await db.query(updateSql, [participationId]);

        res.redirect(`/missions/${missionId}`); 

    } catch (error) {
        console.error("Erreur approveApplication :", error);
        res.status(500).render("error", { message: "Erreur approbation." });
    }
};


module.exports = {
    getAllMissions,
    getMissionById,
    getCreateMissionPage,
    createMission,
    getEditMissionPage,
    updateMission,
    deleteMission,
    applyToMission,
    approveApplication 
};