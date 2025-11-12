const express = require("express");
const router = express.Router();

// Middleware для проверки авторизации
const isAuthenticated = (req, res, next) => {
  if (!req.session.user) {
    return res.redirect("/signin");
  }
  next();
};

// Профиль пользователя
router.get("/profile", isAuthenticated, (req, res) => {
  res.render("user_profile", { user: req.session.user });
});

module.exports = router;