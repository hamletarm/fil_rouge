const db = require("../config/database");
const bcrypt = require("bcryptjs");

// --- Функция для отображения страницы регистрации ---
// Файл: src/controller/auth.controller.js

const getSignUpPage = async (req, res) => {
    try {
        // ИСПРАВЛЕНО: Используем псевдонимы (AS) для правильных имен столбцов
        const [cities] = await db.query(
            "SELECT city_id AS id, city_name AS name FROM city ORDER BY city_name ASC"
        );

        res.render("signUp", {
            error: null,
            cities: cities // Теперь этот массив содержит объекты с полями 'id' и 'name'
        });
    } catch (error) {
        console.error("ERREUR LORS DU CHARGEMENT DES VILLES:", error);
        res.render("signUp", {
            error: "Erreur serveur. Impossible de charger la liste des villes.",
            cities: []
        });
    }
};

// ... остальная часть контроллера остается без изменений ...

// --- Функция для обработки регистрации нового пользователя ---
const signUp = async (req, res) => {
    const [cities] = await db.query("SELECT * FROM city").catch(() => [[]]);

    const renderWithError = (errorMessage) => {
        return res.render("signUp", {
            error: errorMessage,
            cities: cities
        });
    };

    try {
        const { surname, name, email, phone, city, role, password } = req.body;

        if (!surname || !name || !email || !password || !role) {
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
        const roleId = Number(role);

        const [result] = await db.query(
            `INSERT INTO user (surname, name, email, phone, city, role, password_hash) VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [surname, name, email, phone || null, cityId, roleId, hashedPassword]
        );

        console.log("Utilisateur créé avec ID:", result.insertId);

        req.session.successMessage = "Inscription réussie ! Vous pouvez maintenant vous connecter.";
        res.redirect("/auth/signin");

    } catch (error) {
        console.error(" ERREUR LORS DE L'INSCRIPTION:", error);
        res.render("signUp", {
            error: "Erreur serveur. Veuillez réessayer.",
            cities: cities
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

// --- ИСПРАВЛЕННАЯ функция для обработки входа (POST) ---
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
        const [users] = await db.query("SELECT * FROM user WHERE email = ?", [email]);
        
        if (users.length === 0) {
            return renderError("Email ou mot de passe incorrect.");
        }
        
        const user = users[0];
        const match = await bcrypt.compare(password, user.password_hash);
        
        if (!match) {
            return renderError("Email ou mot de passe incorrect.");
        }
        
        // Устанавливаем данные в сессию с ПРАВИЛЬНЫМ именем ID
        req.session.user = {
            id: user.id_user, // <--- ИСПРАВЛЕНО
            surname: user.surname,
            name: user.name,
            email: user.email,
            role: user.role,
        };
        
        // Явно сохраняем сессию перед перенаправлением
        req.session.save(err => {
            if (err) {
                console.error("Session save error:", err);
                return renderError("Erreur serveur. Veuillez réessayer.");
            }
            console.log(`✅ Пользователь успешно сохранен в сессию: ${user.email}`);
            console.log(`Connexion réussie для l'utilisateur: ${user.email}`);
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
    signin2,
    signIn, 
    logout, 
};