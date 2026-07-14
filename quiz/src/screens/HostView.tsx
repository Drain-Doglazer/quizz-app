import { ChevronRight, Users, Zap } from "lucide-react";
import { useEffect, useState } from "react";
import type { Screen, UserProfile } from "../App";
import { useQuiz } from "../context/QuizContext";

const ANSWER_STYLES = [
  {
    bg: "bg-red-500",
    light: "bg-red-500/10",
    text: "text-red-400",
    border: "border-red-500/30",
    shape: "▲",
  },
  {
    bg: "bg-blue-500",
    light: "bg-blue-500/10",
    text: "text-blue-400",
    border: "border-blue-500/30",
    shape: "◆",
  },
  {
    bg: "bg-yellow-500",
    light: "bg-yellow-500/10",
    text: "text-yellow-400",
    border: "border-yellow-500/30",
    shape: "●",
  },
  {
    bg: "bg-green-500",
    light: "bg-green-500/10",
    text: "text-green-400",
    border: "border-green-500/30",
    shape: "■",
  },
];

interface Props {
  user: UserProfile;
  navigate: (s: Screen) => void;
}

export default function HostView({ user, navigate }: Props) {
  // ✅ Подключаем контекст
  const {
    activeQuiz,
    currentQuestionIndex,
    setCurrentQuestionIndex,
    gameState,
    setGameState,
    players,
  } = useQuiz();

  // Локальный стейт только для визуальной симуляции (пока нет реального бэкенда)
  const [timeLeft, setTimeLeft] = useState(20);
  const [answered, setAnswered] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const [answerCounts, setAnswerCounts] = useState([0, 0, 0, 0]);

  // ✅ Защита: если квиз не выбран, возвращаем в дашборд
  if (!activeQuiz) {
    navigate("org-dashboard");
    return null;
  }

  // ✅ Берем реальные данные из контекста
  const q = activeQuiz.questions[currentQuestionIndex];
  const TOTAL_Q = activeQuiz.questions.length;
  const TOTAL_PLAYERS = Math.max(players.length, 1); // Минимум 1, чтобы не было деления на 0

  // ✅ Сброс состояния при смене вопроса
  useEffect(() => {
    setTimeLeft(q.timeLimit || 20); // Берем реальное время из настроек вопроса!
    setAnswered(0);
    setShowResults(false);
    setAnswerCounts([0, 0, 0, 0]);
  }, [currentQuestionIndex, q.timeLimit]);

  // ✅ Симуляция таймера и ответов игроков
  useEffect(() => {
    if (showResults || gameState !== "playing") return;

    const interval = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setShowResults(true);
          return 0;
        }
        return t - 1;
      });

      // Симулируем, что игроки отвечают
      setAnswered((n) =>
        Math.min(n + Math.floor(Math.random() * 2 + 0.3), TOTAL_PLAYERS),
      );
    }, 1000);

    return () => clearInterval(interval);
  }, [showResults, gameState, TOTAL_PLAYERS]);

  // ✅ Генерация фейковой статистики для красивого UI (пока нет реальных ответов)
  useEffect(() => {
    if (showResults) {
      setAnswerCounts([
        Math.floor(Math.random() * 5) + 4,
        Math.floor(Math.random() * 3) + 1,
        Math.floor(Math.random() * 2) + 1,
        Math.floor(Math.random() * 2),
      ]);
    }
  }, [showResults]);

  const handleNext = () => {
    if (currentQuestionIndex >= TOTAL_Q - 1) {
      setGameState("finished");
      navigate("leaderboard");
    } else {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  if (!q) return null;

  return (
    <div className="min-h-screen bg-bg flex flex-col overflow-hidden relative">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] rounded-full bg-violet-800 opacity-[0.06] blur-[120px]" />
      </div>

      {/* Top bar */}
      <div className="relative z-10 flex items-center justify-between px-8 py-5">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-violet-600 flex items-center justify-center">
            <Zap size={16} className="text-white" fill="white" />
          </div>
          <span className="text-white font-bold font-display">
            {activeQuiz.title}
          </span>
        </div>

        {/* Progress */}
        <div className="flex items-center gap-3">
          <span className="text-muted text-sm">Вопрос</span>
          <span className="text-white font-bold font-mono-code">
            {currentQuestionIndex + 1} / {TOTAL_Q}
          </span>
          <div className="flex gap-1 ml-2">
            {activeQuiz.questions.map((_, i) => (
              <div
                key={i}
                className={`h-1.5 w-8 rounded-full transition-all ${
                  i < currentQuestionIndex
                    ? "bg-violet-600"
                    : i === currentQuestionIndex
                      ? "bg-violet-400"
                      : "bg-surface-2"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Timer */}
        <div
          className={`flex items-center gap-2 px-4 py-2 rounded-2xl border font-mono-code font-bold text-2xl transition-all ${
            timeLeft <= 5 && !showResults
              ? "border-red-500/50 bg-red-500/10 text-red-400"
              : "border-border bg-surface text-white"
          }`}
        >
          {showResults ? "—" : timeLeft}
          <span className="text-xs font-normal font-sans text-muted">сек</span>
        </div>
      </div>

      {/* Question */}
      <div className="relative z-10 flex-1 flex flex-col px-10 py-6">
        <div className="max-w-4xl mx-auto w-full flex flex-col h-full">
          {/* Answered bar */}
          <div className="flex items-center gap-3 mb-8">
            <Users size={16} className="text-muted" />
            <div className="flex-1 h-2 bg-surface-2 rounded-full overflow-hidden">
              <div
                className="h-full bg-violet-500 rounded-full transition-all duration-700"
                style={{ width: `${(answered / TOTAL_PLAYERS) * 100}%` }}
              />
            </div>
            <span className="text-sm text-white font-mono-code font-semibold">
              {answered}/{TOTAL_PLAYERS}
            </span>
            <span className="text-sm text-muted">ответили</span>
          </div>

          {/* Question text */}
          <div className="flex-1 flex items-center justify-center mb-10">
            {/* 🆕 Отображаем картинку, если она есть в вопросе */}
            {q.image && (
              <img
                src={q.image}
                alt="Question illustration"
                className="max-h-64 object-contain mb-6 rounded-xl border border-border shadow-lg bg-surface"
              />
            )}

            <h2 className="text-4xl font-bold text-white font-display text-center leading-tight max-w-2xl">
              {q.text}
            </h2>
          </div>

          {/* Answers */}
          <div className="grid grid-cols-2 gap-4">
            {q.options.map((option, i) => {
              const style = ANSWER_STYLES[i] || ANSWER_STYLES[0];
              // Проверяем правильный ответ (поддержка и single, и multiple)
              const isCorrect = Array.isArray(q.correct)
                ? q.correct.includes(i)
                : q.correct === i;

              const count = answerCounts[i] || 0;
              const maxCount = Math.max(...answerCounts, 1);

              return (
                <div
                  key={i}
                  className={`rounded-2xl border p-5 transition-all ${
                    showResults
                      ? isCorrect
                        ? "border-green-500/50 bg-green-500/10"
                        : "border-border bg-surface opacity-60"
                      : `${style.light} ${style.border} border`
                  }`}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <span
                      className={`text-xl ${showResults ? (isCorrect ? "text-green-400" : "text-muted") : style.text}`}
                    >
                      {style.shape}
                    </span>
                    <span
                      className={`font-semibold text-lg ${showResults ? (isCorrect ? "text-green-300" : "text-white/50") : "text-white"}`}
                    >
                      {option}
                    </span>
                    {showResults && (
                      <span className="ml-auto font-bold font-mono-code text-sm text-white/80">
                        {count}
                      </span>
                    )}
                  </div>
                  {showResults && (
                    <div className="h-1.5 bg-surface-2 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${isCorrect ? "bg-green-500" : style.bg}`}
                        style={{ width: `${(count / maxCount) * 100}%` }}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Next button */}
      <div className="relative z-10 flex justify-end px-10 pb-8">
        {showResults && (
          <button
            onClick={handleNext}
            className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white font-bold px-8 py-4 rounded-2xl text-lg transition-all shadow-xl shadow-violet-600/20"
          >
            {currentQuestionIndex >= TOTAL_Q - 1
              ? "Таблица лидеров"
              : "Следующий вопрос"}
            <ChevronRight size={22} />
          </button>
        )}
      </div>
    </div>
  );
}
