// Configuration et initialisation du pool de connexions à la base de données MySQL
// Optimisé pour s'intégrer efficacement dans l'architecture MVC du projet
const mysql = require("mysql2/promise");
const dotenv = require("dotenv");

dotenv.config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "root",
  database: process.env.DB_NAME || "les_eclaireurs_solidaires",
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: "utf8mb4"
});

// Проверка подключения
(async () => {
  try {
    const conn = await pool.getConnection();
    console.log("✅ MySQL connection established successfully");
    conn.release();
  } catch (err) {
    console.error("❌ MySQL connection error:", err.message);
  }
})();

module.exports = pool;