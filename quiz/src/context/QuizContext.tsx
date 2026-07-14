// src/context/QuizContext.tsx
import { createContext, ReactNode, useContext, useState } from "react";

// --- ТИПЫ ДАННЫХ ---
export type Question = {
  id: string;
  text: string;
  type: "single" | "multiple" | "truefalse";
  options: string[];
  correct: number | number[];
  timeLimit: number;
  points: number;
  image?: string;
};

export type Quiz = {
  id: string;
  title: string;
  description: string;
  category: string;
  questions: Question[];
  status: "draft" | "active" | "finished";
  code?: string;
};

export type Player = {
  id: string;
  name: string;
  score: number;
  avatar?: string;
  color?: string;
};

// --- ТИП КОНТЕКСТА ---
export type QuizContextType = {
  // Управление списком квизов
  quizzes: Quiz[];
  addQuiz: (quiz: Quiz) => void;
  updateQuiz: (id: string, quiz: Quiz) => void;
  deleteQuiz: (id: string) => void;

  // 🆕 Управление редактированием квиза
  editingQuiz: Quiz | null;
  setEditingQuiz: (quiz: Quiz | null) => void;

  // Управление активной игрой
  activeQuiz: Quiz | null;
  setActiveQuiz: (quiz: Quiz | null) => void;

  // Управление комнатой
  roomCode: string | null;
  setRoomCode: (code: string | null) => void;

  // Управление игроками
  players: Player[];
  addPlayer: (player: Player) => void;
  clearPlayers: () => void;
  addTestPlayer: (name?: string) => void;

  // Состояние игры
  currentQuestionIndex: number;
  setCurrentQuestionIndex: (index: number) => void;
  gameState: "waiting" | "playing" | "finished";
  setGameState: (state: "waiting" | "playing" | "finished") => void;

  // Очки
  scores: Record<string, number>;
  addScore: (playerId: string, points: number) => void;

  // Сброс игры
  resetGame: () => void;
};

// --- СОЗДАНИЕ КОНТЕКСТА ---
const QuizContext = createContext<QuizContextType | undefined>(undefined);

// --- ПРОВАЙДЕР ---
export const QuizProvider = ({ children }: { children: ReactNode }) => {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [editingQuiz, setEditingQuiz] = useState<Quiz | null>(null); // 🆕 ДОБАВЛЕНО
  const [roomCode, setRoomCode] = useState<string | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [gameState, setGameState] = useState<
    "waiting" | "playing" | "finished"
  >("waiting");
  const [scores, setScores] = useState<Record<string, number>>({});

  const addQuiz = (quiz: Quiz) => setQuizzes((prev) => [...prev, quiz]);

  const updateQuiz = (id: string, updatedQuiz: Quiz) => {
    setQuizzes((prev) => prev.map((q) => (q.id === id ? updatedQuiz : q)));
  };

  const deleteQuiz = (id: string) =>
    setQuizzes((prev) => prev.filter((q) => q.id !== id));

  const addPlayer = (player: Player) => {
    setPlayers((prev) => {
      // Не добавляем дубликаты
      if (prev.some((p) => p.id === player.id)) return prev;
      return [...prev, player];
    });
    setScores((prev) => ({ ...prev, [player.id]: 0 }));
  };

  const clearPlayers = () => {
    setPlayers([]);
    setScores({});
  };

  const addTestPlayer = (name?: string) => {
    const randomNames = [
      "Алексей К.",
      "Мария С.",
      "Иван П.",
      "Анна В.",
      "Дмитрий Н.",
      "Елена М.",
      "Сергей Р.",
      "Ольга Т.",
      "Николай Б.",
      "Юлия Ф.",
      "Андрей Г.",
      "Кристина Д.",
    ];
    const emojis = [
      "🦊",
      "🐼",
      "🦁",
      "",
      "🦄",
      "🐯",
      "🐧",
      "🦋",
      "🐙",
      "🦕",
      "🐻",
      "",
    ];
    const colors = [
      "bg-violet-500",
      "bg-blue-500",
      "bg-green-500",
      "bg-yellow-500",
      "bg-red-500",
      "bg-pink-500",
    ];

    const finalName =
      name || randomNames[Math.floor(Math.random() * randomNames.length)];
    const newPlayer: Player = {
      id: crypto.randomUUID(),
      name: finalName,
      score: 0,
      avatar: emojis[Math.floor(Math.random() * emojis.length)],
      color: colors[Math.floor(Math.random() * colors.length)],
    };
    addPlayer(newPlayer);
  };

  const addScore = (playerId: string, points: number) => {
    setScores((prev) => ({
      ...prev,
      [playerId]: (prev[playerId] || 0) + points,
    }));
  };

  const resetGame = () => {
    setActiveQuiz(null);
    setEditingQuiz(null); // 🆕 Сбрасываем редактируемый квиз
    setRoomCode(null);
    clearPlayers();
    setCurrentQuestionIndex(0);
    setGameState("waiting");
  };

  return (
    <QuizContext.Provider
      value={{
        quizzes,
        addQuiz,
        updateQuiz,
        deleteQuiz,
        editingQuiz, // 🆕 ДОБАВЛЕНО
        setEditingQuiz, // 🆕 ДОБАВЛЕНО
        activeQuiz,
        setActiveQuiz,
        roomCode,
        setRoomCode,
        players,
        addPlayer,
        clearPlayers,
        addTestPlayer,
        currentQuestionIndex,
        setCurrentQuestionIndex,
        gameState,
        setGameState,
        scores,
        addScore,
        resetGame,
      }}
    >
      {children}
    </QuizContext.Provider>
  );
};

// --- ХУК ДЛЯ УДОБНОГО ИСПОЛЬЗОВАНИЯ ---
export const useQuiz = () => {
  const context = useContext(QuizContext);
  if (!context) {
    throw new Error("useQuiz must be used within a QuizProvider");
  }
  return context;
};
