// 1. dotenv.config() должен быть САМОЙ ПЕРВОЙ строкой
const dotenv = require("dotenv");
dotenv.config();

const express = require("express");
const path = require("path");
const session = require("express-session");
// ИЗМЕНЕНИЕ: Возвращаем хранилище сессий в MySQL
const MySQLStore = require("express-mysql-session")(session);

// ИЗМЕНЕНИЕ: Импортируем НОВЫЙ маршрут для проектов
const missionsRoutes = require("./src/route/missions.route");
const authRoutes = require("./src/route/auth.route");
const adminRoutes = require("./src/route/admin.route");
const userRoutes = require("./src/route/user.route");
const projectsRoutes = require("./src/route/projects.route"); // <-- ДОБАВЛЕНО

const app = express();
console.log('Démarrage du serveur...');

// ИЗМЕНЕНИЕ: Настраиваем подключение к БД для хранилища сессий
const dbOptions = {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME   || 'les_eclaireurs_solidaires',
};
console.log('---A----');
const sessionStore = new MySQLStore(dbOptions);
console.log('---B----');

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "src/views"));

app.use(express.static(path.join(__dirname, "src/public")));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// ИЗМЕНЕНИЕ: Возвращаем НАДЕЖНУЮ конфигурацию сессии
app.use(
    session({
        secret: "super_secret_key",
        resave: false,
        saveUninitialized: false,
        store: sessionStore, // Используем хранилище MySQL
        cookie: {
            secure: false, // Установите true, если используете HTTPS
            maxAge: 1000 * 60 * 60 * 24 // Сессия на 24 часа
        }
    })
);
console.log('---C----');
// Middleware для передачи пользователя во все шаблоны
app.use((req, res, next) => {
    res.locals.user = req.session.user || null;
    next();
});
console.log('---D----');
// Middleware для логгирования всех запросов
app.use((req, res, next) => {
    console.log(`🌐 ${req.method} ${req.url}`);
    next();
});

// --- Подключение всех модулей маршрутизации ---
app.use("/auth", authRoutes);
app.use("/missions", missionsRoutes);
app.use("/admin", adminRoutes);
app.use("/user", userRoutes);
app.use("/projects", projectsRoutes); // <-- ДОБАВЛЕНО

// --- Главный маршрут ---
app.get("/", (req, res) => {
    console.log('---E----');
    res.render("index");
});

// УДАЛЕНО: Старые маршруты-заглушки для /missions и /projects УДАЛЕНЫ,
// так как теперь они обрабатываются через app.use() выше.

// Redirection для совместимости (можно оставить)
app.get("/signin", (req, res) => res.redirect("/auth/signin"));
app.get("/signup", (req, res) => res.redirect("/auth/signup"));

const PORT = process.env.PORT || 3002;
app.listen(PORT, () => {
    console.log(`Serveur lancé sur http://localhost:${PORT}`);
});