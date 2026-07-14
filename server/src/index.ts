import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";
import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import { createServer } from "http";
import jwt from "jsonwebtoken";
import multer from "multer";
import path from "path";
import { Server } from "socket.io";
import { fileURLToPath } from "url";

dotenv.config();

// Настройка __dirname для ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Инициализация Prisma Client
const prisma = new PrismaClient({
  datasourceUrl: process.env.DATABASE_URL,
});

const app = express();
const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: "http://localhost:8443",
    methods: ["GET", "POST"],
    credentials: true,
  },
});

app.use(cors());
app.use(express.json());

// 📷 НАСТРОЙКА ЗАГРУЗКИ ФАЙЛОВ
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, "../uploads");
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Разрешены только изображения"));
    }
  },
});

//  РАЗДАЧА СТАТИЧЕСКИХ ФАЙЛОВ
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

// ==========================================
// 🔐 МАРШРУТЫ АВТОРИЗАЦИИ
// ==========================================

app.post("/api/auth/register", async (req, res) => {
  try {
    const { email, password, name, role } = req.body;
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Пользователь с таким email уже существует",
      });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const newUser = await prisma.user.create({
      data: { email, passwordHash, name, role: role || "participant" },
    });
    const token = jwt.sign(
      { id: newUser.id, role: newUser.role },
      process.env.JWT_SECRET || "super-secret-key",
      { expiresIn: "7d" },
    );
    res.status(201).json({
      success: true,
      message: "Регистрация успешна!",
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
      },
      token,
    });
  } catch (error) {
    console.error("Ошибка регистрации:", error);
    res
      .status(500)
      .json({ success: false, message: "Ошибка сервера при регистрации" });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res
        .status(401)
        .json({ success: false, message: "Неверный email или пароль" });
    }
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      return res
        .status(401)
        .json({ success: false, message: "Неверный email или пароль" });
    }
    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET || "super-secret-key",
      { expiresIn: "7d" },
    );
    res.status(200).json({
      success: true,
      message: "Вход выполнен успешно!",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      token,
    });
  } catch (error) {
    console.error("Ошибка входа:", error);
    res
      .status(500)
      .json({ success: false, message: "Ошибка сервера при входе" });
  }
});

// ==========================================
// 📝 МАРШРУТЫ КВИЗОВ
// ==========================================

app.post("/api/quizzes", async (req, res) => {
  try {
    const { title, description, category, questions } = req.body;
    const newQuiz = await prisma.quiz.create({
      data: {
        title,
        description,
        category,
        status: "draft",
        questions: {
          create: questions.map((q: any, index: number) => ({
            text: q.text,
            options: q.options,
            correct: Array.isArray(q.correct) ? q.correct : [q.correct],
            timeLimit: q.timeLimit || 30,
            points: q.points || 100,
            order: index,
            image: q.image,
          })),
        },
      },
      include: { questions: true },
    });
    res.status(201).json({
      success: true,
      message: "Квиз успешно создан!",
      quiz: newQuiz,
    });
  } catch (error) {
    console.error("Ошибка при создании квиза:", error);
    res
      .status(500)
      .json({ success: false, message: "Внутренняя ошибка сервера" });
  }
});

app.get("/api/quizzes", async (req, res) => {
  try {
    const quizzes = await prisma.quiz.findMany({
      include: { questions: true },
      orderBy: { createdAt: "desc" },
    });
    res.json({ success: true, quizzes });
  } catch (error) {
    console.error("Ошибка при получении квизов:", error);
    res.status(500).json({ success: false, message: "Ошибка сервера" });
  }
});

// 🆕 ПОЛУЧЕНИЕ ОДНОГО КВИЗА ПО ID
app.get("/api/quizzes/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const quiz = await prisma.quiz.findUnique({
      where: { id },
      include: { questions: true },
    });

    if (!quiz) {
      return res
        .status(404)
        .json({ success: false, message: "Квиз не найден" });
    }

    res.json({ success: true, quiz });
  } catch (error) {
    console.error("Ошибка при получении квиза:", error);
    res.status(500).json({ success: false, message: "Ошибка сервера" });
  }
});

// 📷 МАРШРУТ ЗАГРУЗКИ ИЗОБРАЖЕНИЙ
app.post("/api/upload", upload.single("image"), (req, res) => {
  try {
    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "Файл не загружен" });
    }
    const imageUrl = `http://localhost:3001/uploads/${req.file.filename}`;
    res.json({ success: true, url: imageUrl });
  } catch (error) {
    console.error("Ошибка загрузки файла:", error);
    res
      .status(500)
      .json({ success: false, message: "Ошибка сервера при загрузке" });
  }
});

// ==========================================
// 🔌 WEBSOCKET
// ==========================================

io.on("connection", (socket) => {
  console.log(`✅ Клиент подключился: ${socket.id}`);
  socket.on("disconnect", () => {
    console.log(`❌ Клиент отключился: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 3001;

httpServer.listen(PORT, () => {
  console.log(`🚀 Сервер запущен на http://localhost:${PORT}`);
  console.log(`🔌 WebSocket готов к работе`);
  console.log(`📷 Загрузка файлов доступна на /api/upload`);
});
