
module.exports.requireAuth = (req, res, next) => {
  if (req.session && req.session.user) {
    next(); 
  } else {
    res.redirect("/signin");
  }
};

module.exports.requireAdmin = (req, res, next) => {
  if (req.session.user && req.session.user.role && req.session.user.role.toLowerCase() === 'admin') {
    next(); 
  } else {
    res.status(403).send('Accès refusé. Droits administrateur requis.');
  }
};