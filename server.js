// 1. dotenv.config() должен быть САМОЙ ПЕРВОЙ строкой
const dotenv = require("dotenv");
dotenv.config();

const express = require("express");
const path = require("path");
const session = require("express-session");
const MySQLStore = require("express-mysql-session")(session);

// --- ИМПОРТ МАРШРУТОВ ---
const missionsRoutes = require("./src/route/missions.route");
const authRoutes = require("./src/route/auth.route");
const adminRoutes = require("./src/route/admin.route");
const userRoutes = require("./src/route/user.route"); 
const projectsRoutes = require("./src/route/projects.route");
const pagesRoutes = require("./src/route/pages.route"); 

// ✅ КОНТРОЛЛЕР ДЛЯ ГЛАВНОЙ СТРАНИЦЫ
const homeController = require("./src/controller/home.controller");

const app = express();
console.log('✅ Démarrage du serveur...');

// --- НАСТРОЙКА БАЗЫ ДАННЫХ (Для сессий) ---
const dbOptions = {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME   || 'les_eclaireurs_solidaires',
};

const sessionStore = new MySQLStore(dbOptions);

// --- НАСТРОЙКА VIEW ENGINE (EJS) ---
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "src/views"));

// --- MIDDLEWARE ---
app.use(express.static(path.join(__dirname, "src/public")));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Sécurisation globale de l'application avant la mise en production
// Validation des entrées, nettoyage des routes et optimisation de la gestion des sessions

// --- КОНФИГУРАЦИЯ СЕССИИ ---
app.use(
    session({
        secret: "super_secret_key",
        resave: false,
        saveUninitialized: false,
        store: sessionStore, // Храним сессии в MySQL
        cookie: {
            secure: false, // false для localhost (http)
            maxAge: 1000 * 60 * 60 * 24 // 24 часа
        }
    })
);

// --- GLOBAL USER VARIABLE ---
app.use((req, res, next) => {
    res.locals.user = req.session.user || null;
    next();
});

// --- ЛОГИРОВАНИЕ ---
app.use((req, res, next) => {
    console.log(`🌐 ${req.method} ${req.url}`);
    next();
});

// --- ПОДКЛЮЧЕНИЕ МАРШРУТОВ (ROUTES) ---
app.use("/auth", authRoutes);
app.use("/missions", missionsRoutes);
app.use("/admin", adminRoutes);
app.use("/user", userRoutes); 
app.use("/projects", projectsRoutes);
app.use("/", pagesRoutes); 

// --- ГЛАВНАЯ СТРАНИЦА ---
// Используем контроллер, чтобы загрузить данные (новые миссии)
app.get("/", homeController.getHomePage);

// Редиректы для удобства
app.get("/signin", (req, res) => res.redirect("/auth/signin"));
app.get("/signup", (req, res) => res.redirect("/auth/signup"));

// --- ЗАПУСК СЕРВЕРА ---
const PORT = process.env.PORT || 3002;
app.listen(PORT, () => {
    console.log(`Serveur lancé sur http://localhost:${PORT}`);
});