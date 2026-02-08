const express = require("express");
const fs = require("fs");
const path = require("path");
const app = express();
const PORT = 3000;

app.get("/users/:id", (req, res) => {
  const userId = parseInt(req.params.id);

  const data = fs.readFileSync(path.join(__dirname, "users.json"), "utf-8");
  const users = JSON.parse(data);

  const user = users.find((u) => u.id === userId);

  if (!user) {
    return res.status(404).send("<h1>Пользователь не найден</h1>");
  }

  res.send(`
        <html>
            <body>
                <h1>Профиль пользователя</h1>
                <p><strong>Имя:</strong> ${user.name}</p>
                <p><strong>Возраст:</strong> ${user.age}</p>
                <a href="/">На главную</a>
            </body>
        </html>
    `);
});

app.get("/search", (req, res) => {
  const query = req.query.query;
  const dictionary = [
    "Акула",
    "Черепаха",
    "Обезьяна",
    "Утка",
    "Волк",
    "Медведь",
  ];

  if (!query) {
    return res.json({ results: [] });
  }

  const filtered = dictionary.filter((item) =>
    item.toLowerCase().includes(query.toLowerCase()),
  );

  res.json({
    search: query,
    results: filtered,
  });
});

const adminAuth = (req, res, next) => {
  if (req.headers["x-admin"] === "true") {
    next();
  } else {
    res.status(403).json({ error: "Доступ запрещен" });
  }
};

app.get("/admin", adminAuth, async (req, res) => {
  const files = await fs.promises.readdir("public");
  res.json({
    message: "Добро пожаловать в админ-панель!",
    files: files,
  });
});

app.get("/time", (req, res) => {
  const now = new Date();
  const timeString = now.toTimeString().split(" ")[0];

  res.send(timeString);
});

app.get("/download", (req, res) => {
  const filePath = path.join(__dirname, "public/docs/example.pdf");
  res.download(filePath);
});

app.listen(PORT, () => {
  console.log(`Выполняется на http://localhost:${PORT}`);
});
