const db = require("../config/database");
const bcrypt = require("bcryptjs");

// --- Функция для отображения страницы регистрации ---
const getSignUpPage = async (req, res) => {
    try {
        const [cities] = await db.query(
            "SELECT city_id AS id, city_name AS name FROM city ORDER BY city_name ASC"
        );
        res.render("signUp", {
            error: null,
            cities: cities 
        });
    } catch (error) {
        console.error("ERREUR LORS DU CHARGEMENT DES VILLES:", error);
        res.render("signUp", {
            error: "Erreur serveur. Impossible de charger la liste des villes.",
            cities: []
        });
    }
};

// =========================================================
// 1. ПУБЛИЧНАЯ РЕГИСТРАЦИЯ (СЕКЬЮРНАЯ ВЕРСИЯ)
// =========================================================
const signUp = async (req, res) => {
    const [cities] = await db.query("SELECT * FROM city").catch(() => [[]]);

    const renderWithError = (errorMessage) => {
        return res.render("signUp", {
            error: errorMessage,
            cities: cities
        });
    };

    try {
        const { surname, name, email, phone, city, password } = req.body;

        if (!surname || !name || !email || !password) {
            return renderWithError("Tous les champs obligatoires doivent être remplis.");
        }
        if (password.length < 6) {
            return renderWithError("Le mot de passe doit contenir au moins 6 caractères.");
        }

        const [userExists] = await db.query("SELECT * FROM user WHERE email = ?", [email]);
        if (userExists.length > 0) {
            return renderWithError("Cet email est déjà utilisé.");
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const cityId = city ? Number(city) : null;
        
        // !!! БЕЗОПАСНОСТЬ: Жестко прописываем роль 'USER' (ID = 2)
        const roleId = 2; 

        const [result] = await db.query(
            `INSERT INTO user (surname, name, email, phone, city, role, password_hash) VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [surname, name, email, phone || null, cityId, roleId, hashedPassword]
        );

        console.log("Nouvel utilisateur standard créé avec ID:", result.insertId);

        req.session.successMessage = "Inscription réussie ! Vous pouvez maintenant vous connecter.";
        res.redirect("/auth/signin");

    } catch (error) {
        console.error("ERREUR LORS DE L'INSCRIPTION:", error);
        res.render("signUp", {
            error: "Erreur serveur. Veuillez réessayer.",
            cities: cities
        });
    }
};

// =========================================================
// 2. ФУНКЦИИ ДЛЯ АДМИНИСТРАТОРА
// =========================================================

// А. ПОКАЗАТЬ ФОРМУ (GET) - ЭТО МЫ ДОБАВЛЯЕМ!
const getCreateAdminForm = (req, res) => {
    // Проверка безопасности: только Админ может видеть эту страницу
    if (!req.session.user || req.session.user.role !== 'admin') {
        return res.redirect('/');
    }

    // Проверяем, есть ли сообщение об успехе в URL (dashboard?message=admin_created)
    const successMsg = req.query.message === 'admin_created' ? "Nouvel administrateur créé avec succès !" : null;

    // Рендерим файл views/create_admin.ejs
    res.render("create_admin", {
        error: null,
        successMessage: successMsg
    });
};

// Б. ОБРАБОТАТЬ ФОРМУ (POST)
const createAdmin = async (req, res) => {
    // Проверка безопасности
    if (!req.session.user || req.session.user.role !== 'admin') {
        return res.status(403).send("ACCÈS REFUSÉ : Seul un administrateur peut créer un compte admin.");
    }

    try {
        const { surname, name, email, password } = req.body;

        if (!surname || !name || !email || !password) {
            // Если ошибка, возвращаем форму с ошибкой
            return res.render("create_admin", {
                error: "Tous les champs sont obligatoires.",
                successMessage: null
            });
        }

        const [userExists] = await db.query("SELECT * FROM user WHERE email = ?", [email]);
        if (userExists.length > 0) {
             return res.render("create_admin", {
                error: "Cet email est déjà utilisé.",
                successMessage: null
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        
        // !!! БЕЗОПАСНОСТЬ: Жестко прописываем роль 'ADMIN' (ID = 1)
        const roleId = 1; 

        await db.query(
            `INSERT INTO user (surname, name, email, phone, city, role, password_hash) VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [surname, name, email, null, null, roleId, hashedPassword]
        );

        console.log("Nouvel ADMINISTRATEUR créé par :", req.session.user.email);

        // Перезагружаем страницу с сообщением об успехе
        res.redirect("/auth/admin/create?message=admin_created");

    } catch (error) {
        console.error("ERREUR CRÉATION ADMIN:", error);
        res.status(500).render("create_admin", {
            error: "Erreur serveur lors de la création de l'admin.",
            successMessage: null
        });
    }
};


// --- Функция для отображения страницы входа (GET) ---
const signin2 = (req, res) => {
    const successMessage = req.session.successMessage;
    const errorMessage = req.session.errorMessage;
    
    delete req.session.successMessage;
    delete req.session.errorMessage;

    res.render("signIn", {
        error: errorMessage,
        successMessage: successMessage
    });
};

// --- Функция Входа ---
const signIn = async (req, res) => {
    const { email, password } = req.body;
    
    const renderError = (message) => {
        req.session.errorMessage = message;
        return res.redirect("/auth/signin");
    };

    if (!email || !password) {
        return renderError("Veuillez saisir votre email et votre mot de passe.");
    }
    
    try {
        const sql = `
            SELECT user.*, role.role_name 
            FROM user 
            JOIN role ON user.role = role.role_id 
            WHERE user.email = ?
        `;

        const [users] = await db.query(sql, [email]);
        
        if (users.length === 0) {
            return renderError("Email ou mot de passe incorrect.");
        }
        
        const user = users[0];
        const match = await bcrypt.compare(password, user.password_hash);
        
        if (!match) {
            return renderError("Email ou mot de passe incorrect.");
        }
        
        req.session.user = {
            id: user.id_user,
            surname: user.surname,
            name: user.name,
            email: user.email,
            role: user.role_name // 'admin' или 'user'
        };
        
        req.session.save(err => {
            if (err) {
                console.error("Session save error:", err);
                return renderError("Erreur serveur. Veuillez réessayer.");
            }
            res.redirect("/");
        });
        
    } catch (error) {
        console.error(" ERREUR LORS DE LA CONNEXION:", error);
        return renderError("Erreur serveur. Veuillez réessayer.");
    }
};

// --- Функция для выхода из системы ---
const logout = (req, res) => {
    req.session.destroy(err => {
        if (err) {
            console.error("ERREUR LORS DE LA DÉCONNEXION:", err);
            return res.redirect('/');
        }
        res.clearCookie('connect.sid'); 
        res.redirect('/auth/signin');
    });
};

// --- Экспортируем все функции ---
module.exports = {
    getSignUpPage,
    signUp,
    getCreateAdminForm, // <-- ДОБАВИЛ ЭТУ СТРОКУ
    createAdmin,
    signin2,
    signIn, 
    logout, 
};