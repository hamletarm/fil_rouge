// Файл: src/controller/projects.controller.js

// В будущем здесь будет логика для получения проектов из базы данных
const getProjectsPage = async (req, res) => {
    try {
        // Пока что мы не получаем данные из БД, а просто рендерим страницу.
        // Ваш EJS-файл уже содержит примеры проектов.
        res.render("projects");
    } catch (error) {
        console.error("Ошибка при отображении страницы проектов:", error);
        res.status(500).render("error", { message: "Не удалось загрузить страницу проектов." });
    }
};

module.exports = {
    getProjectsPage
};