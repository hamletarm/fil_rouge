const express = require("express");
const router = express.Router();
// ВАЖНО: Мы указываем путь именно к database.js
const db = require("../config/database"); 

const isAdmin = (req, res, next) => {
    const user = req.session.user;
    if (!user || (user.role !== 'admin' && user.role !== 'Admin')) {
        return res.redirect("/auth/signin");
    }
    next();
};



router.post("/messages/delete/:id", isAdmin, async (req, res) => {
    const messageId = req.params.id;

    if (!db) {
        return res.status(500).send("Erreur: La base de données n'est pas connectée.");
    }

    try {
        // Удаление из таблицы contact_message
        const [result] = await db.query("DELETE FROM contact_message WHERE id_message = ?", [messageId]);

        console.log(`✅ Message ID ${messageId} supprimé.`);
        res.redirect("/user/profile");
        
    } catch (err) {
        console.error("❌ Erreur SQL:", err.message);
        res.status(500).send("Une erreur est survenue lors de la suppression.");
    }
});

module.exports = router;