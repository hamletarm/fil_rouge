const mysql = require("mysql2/promise");
const dotenv = require("dotenv");

dotenv.config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password_hash: process.env.DB_PSWD || "",
  database: process.env.DB_NAME || "les_eclaireurs_solidaires",
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: "utf8mb4"
});

(async () => {
  try {
    const conn = await pool.getConnection();
    console.log("MySQL connection established successfully");
    conn.release();
  } catch (err) {
    console.error("MySQL connection error:", err.message);
  }
})();

module.exports = pool;