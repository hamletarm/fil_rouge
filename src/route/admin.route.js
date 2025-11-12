const express = require("express");
const router = express.Router();

// Middleware для проверки, что пользователь - администратор
const isAdmin = (req, res, next) => {
  if (!req.session.user) {
    return res.redirect("/signin");
  }
  // Здесь можно добавить проверку роли admin
  next();
};

// Пример: панель администратора
router.get("/", isAdmin, (req, res) => {
  res.render("admin_dashboard");
});

module.exports = router;