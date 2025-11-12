export function requireAuth(req, res, next) {
  if (req.session && req.session.user) {
    return next(); // Пользователь авторизован — продолжаем
  }

  // Не авторизован — отправляем на вход
  res.redirect("/signin");
}