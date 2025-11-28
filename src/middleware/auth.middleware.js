// --- Middleware для проверки, что пользователь вошел ---
module.exports.requireAuth = (req, res, next) => {
  if (req.session && req.session.user) {
    next(); // Пользователь авторизован — продолжаем
  } else {
    // Не авторизован — отправляем на вход
    res.redirect("/signin");
  }
};

// --- Middleware для проверки, что пользователь - АДМИН ---
module.exports.requireAdmin = (req, res, next) => {
  // Этот middleware ДОЛЖен выполняться ПОСЛЕ requireAuth
  
  //
  // ↓↓↓ ВОТ ИСПРАВЛЕНИЕ (добавлено .toLowerCase()) ↓↓↓
  //
  if (req.session.user && req.session.user.role && req.session.user.role.toLowerCase() === 'admin') {
    // Все в порядке, пользователь - админ
    next(); // Пропускаем к контроллеру
  } else {
    // Пользователь залогинен, но не админ
    res.status(403).send('Доступ запрещен. Требуются права администратора.');
  }
};