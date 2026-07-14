import { Check, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { Screen, UserProfile } from "../App";
import { useQuiz } from "../context/QuizContext";

const ANSWER_CONFIG = [
  {
    bg: "bg-red-500",
    hover: "hover:bg-red-600",
    border: "border-red-600",
    shape: "▲",
    label: "A",
  },
  {
    bg: "bg-blue-500",
    hover: "hover:bg-blue-600",
    border: "border-blue-600",
    shape: "◆",
    label: "B",
  },
  {
    bg: "bg-yellow-500",
    hover: "hover:bg-yellow-600",
    border: "border-yellow-600",
    shape: "●",
    label: "C",
  },
  {
    bg: "bg-green-500",
    hover: "hover:bg-green-600",
    border: "border-green-600",
    shape: "■",
    label: "D",
  },
];

type AnswerState = "idle" | "selected" | "correct" | "wrong" | "timeout";

interface Props {
  user: UserProfile;
  navigate: (s: Screen) => void;
}

export default function PlayerView({ user, navigate }: Props) {
  const { activeQuiz, currentQuestionIndex, gameState } = useQuiz();

  // Если квиз не выбран, возвращаем на экран входа
  if (!activeQuiz || !activeQuiz.questions[currentQuestionIndex]) {
    navigate("auth");
    return null;
  }

  const q = activeQuiz.questions[currentQuestionIndex];
  const TOTAL_Q = activeQuiz.questions.length;

  const [timeLeft, setTimeLeft] = useState(q.timeLimit || 20);
  const [selected, setSelected] = useState<number | null>(null);
  const [state, setState] = useState<AnswerState>("idle");

  const circumference = 2 * Math.PI * 42;
  const progress = timeLeft / (q.timeLimit || 20);
  const dashoffset = circumference * (1 - progress);

  // Сброс состояния при смене вопроса
  useEffect(() => {
    setTimeLeft(q.timeLimit || 20);
    setSelected(null);
    setState("idle");
  }, [currentQuestionIndex, q.timeLimit]);

  useEffect(() => {
    if (state !== "idle") return;
    const interval = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setState("timeout");
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [state, q.timeLimit]);

  const handleSelect = (idx: number) => {
    if (state !== "idle") return;
    setSelected(idx);
    setState("selected");

    // Имитация проверки ответа (в будущем здесь будет WebSocket)
    setTimeout(() => {
      const isCorrect = Array.isArray(q.correct)
        ? q.correct.includes(idx)
        : q.correct === idx;

      setState(isCorrect ? "correct" : "wrong");
    }, 1500);
  };

  const getButtonStyle = (idx: number) => {
    const cfg = ANSWER_CONFIG[idx];
    if (state === "idle") return `${cfg.bg} ${cfg.hover} opacity-100`;
    if (state === "selected") {
      return idx === selected
        ? `${cfg.bg} ring-4 ring-white/60 scale-[1.02]`
        : `${cfg.bg} opacity-50`;
    }

    const isCorrect = Array.isArray(q.correct)
      ? q.correct.includes(idx)
      : q.correct === idx;

    if (state === "correct" || state === "wrong" || state === "timeout") {
      if (isCorrect) return "bg-green-500 ring-4 ring-green-300/60";
      if (idx === selected && state === "wrong")
        return "bg-red-600 ring-4 ring-red-300/40";
      return `${cfg.bg} opacity-30`;
    }
    return `${cfg.bg} ${cfg.hover}`;
  };

  return (
    <div className="min-h-screen bg-bg flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-6 pt-6 pb-4">
        <div className="text-sm text-muted font-medium">
          Вопрос {currentQuestionIndex + 1}/{TOTAL_Q}
        </div>
        <div className="flex gap-1">
          {Array.from({ length: TOTAL_Q }).map((_, i) => (
            <div
              key={i}
              className={`h-1.5 w-6 rounded-full ${
                i < currentQuestionIndex
                  ? "bg-violet-500"
                  : i === currentQuestionIndex
                    ? "bg-violet-400"
                    : "bg-surface-2"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Timer ring */}
      <div className="flex flex-col items-center pt-4 pb-6">
        <div className="relative w-28 h-28">
          <svg
            width="112"
            height="112"
            viewBox="0 0 112 112"
            className="-rotate-90"
          >
            <circle
              cx="56"
              cy="56"
              r="42"
              fill="none"
              stroke="#1C1C38"
              strokeWidth="8"
            />
            <circle
              cx="56"
              cy="56"
              r="42"
              fill="none"
              stroke={timeLeft <= 5 ? "#EF4444" : "#7C3AED"}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashoffset}
              style={{
                transition: "stroke-dashoffset 1s linear, stroke 0.3s ease",
              }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span
              className={`text-3xl font-bold font-mono-code transition-colors ${timeLeft <= 5 ? "text-red-400" : "text-white"}`}
            >
              {state === "timeout" ? "0" : timeLeft}
            </span>
          </div>
        </div>
      </div>

      {/* Question & Image */}
      <div className="px-6 pb-8 text-center max-w-lg mx-auto w-full">
        {q.image && (
          <img
            src={q.image}
            alt="Question"
            className="max-h-48 object-contain mx-auto mb-4 rounded-xl border border-border shadow-md"
          />
        )}
        <h2 className="text-2xl font-bold text-white font-display leading-snug">
          {q.text}
        </h2>
      </div>

      {/* Answer grid */}
      <div className="flex-1 px-4 pb-6">
        <div className="grid grid-cols-2 gap-3 max-w-lg mx-auto">
          {q.options.map((answer, i) => {
            const cfg = ANSWER_CONFIG[i];
            const isCorrect = Array.isArray(q.correct)
              ? q.correct.includes(i)
              : q.correct === i;
            const isCorrectRevealed =
              (state === "correct" ||
                state === "wrong" ||
                state === "timeout") &&
              isCorrect;
            const isWrongSelected = state === "wrong" && i === selected;

            return (
              <button
                key={i}
                onClick={() => handleSelect(i)}
                disabled={state !== "idle"}
                className={`relative rounded-2xl p-4 text-left transition-all duration-300 ${getButtonStyle(i)} ${state === "idle" ? "active:scale-95" : ""}`}
                style={{ minHeight: "100px" }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-white/70 text-lg">{cfg.shape}</span>
                  <span className="text-white/70 text-xs font-bold">
                    {cfg.label}
                  </span>
                  {isCorrectRevealed && (
                    <div className="ml-auto w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                      <Check size={14} className="text-white" />
                    </div>
                  )}
                  {isWrongSelected && (
                    <div className="ml-auto w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                      <X size={14} className="text-white" />
                    </div>
                  )}
                  {state === "selected" &&
                    i === selected &&
                    !(isCorrectRevealed || isWrongSelected) && (
                      <div className="ml-auto w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    )}
                </div>
                <p className="text-white font-bold text-sm leading-snug">
                  {answer}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Status bar */}
      <div className="px-6 pb-8 text-center max-w-lg mx-auto w-full">
        {state === "idle" && (
          <p className="text-muted text-sm">Выберите ответ</p>
        )}
        {state === "selected" && (
          <p className="text-violet-400 text-sm font-medium animate-pulse">
            Ответ принят, ожидайте...
          </p>
        )}
        {state === "correct" && (
          <div className="flex items-center justify-center gap-2">
            <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center">
              <Check size={16} className="text-white" />
            </div>
            <span className="text-green-400 font-bold text-lg">
              Правильно! +{q.points} очков
            </span>
          </div>
        )}
        {state === "wrong" && (
          <div className="flex items-center justify-center gap-2">
            <div className="w-8 h-8 rounded-full bg-red-500 flex items-center justify-center">
              <X size={16} className="text-white" />
            </div>
            <span className="text-red-400 font-bold text-lg">Неверно</span>
          </div>
        )}
        {state === "timeout" && (
          <p className="text-muted font-medium">Время вышло!</p>
        )}
      </div>
    </div>
  );
}
