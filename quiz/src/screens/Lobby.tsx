// src/screens/Lobby.tsx
import { Check, Copy, LogOut, Play, UserPlus, Users, Zap } from "lucide-react";
import { useEffect, useState } from "react";
import type { Screen, UserProfile } from "../App";
import { useQuiz } from "../context/QuizContext";

const EMOJI_AVATARS = [
  "🦊",
  "🐼",
  "🦁",
  "🐸",
  "🦄",
  "🐯",
  "🐧",
  "🦋",
  "🐙",
  "🦕",
  "🐻",
  "🦅",
];
const COLORS = [
  "bg-violet-500",
  "bg-blue-500",
  "bg-green-500",
  "bg-yellow-500",
  "bg-red-500",
  "bg-pink-500",
  "bg-orange-500",
  "bg-teal-500",
  "bg-cyan-500",
  "bg-indigo-500",
  "bg-rose-500",
  "bg-emerald-500",
];

interface Props {
  role: "host" | "participant";
  user: UserProfile;
  navigate: (s: Screen) => void;
}

export default function Lobby({ role, user, navigate }: Props) {
  const {
    activeQuiz,
    roomCode,
    setRoomCode,
    players,
    addPlayer,
    addTestPlayer,
    clearPlayers,
    setGameState,
    resetGame,
  } = useQuiz();

  const [copied, setCopied] = useState(false);
  const [visibleIds, setVisibleIds] = useState<Set<string>>(new Set());

  // Генерируем код комнаты, если его нет
  useEffect(() => {
    if (!roomCode) {
      const code =
        activeQuiz?.code ||
        Math.random().toString(36).substring(2, 8).toUpperCase();
      setRoomCode(code);
    }
  }, [roomCode, activeQuiz, setRoomCode]);

  // Если участник — добавляем себя в список при входе
  useEffect(() => {
    if (role === "participant") {
      const existingPlayer = players.find((p) => p.id === `user-${user.email}`);
      if (!existingPlayer) {
        addPlayer({
          id: `user-${user.email}`,
          name: user.name,
          score: 0,
          avatar: "⭐",
          color: "bg-violet-500",
        });
      }
    }
  }, [role, user, players, addPlayer]);

  // Плавное появление новых игроков
  useEffect(() => {
    const newIds = players.map((p) => p.id).filter((id) => !visibleIds.has(id));
    if (newIds.length > 0) {
      // Даём таймаут для анимации
      setTimeout(() => {
        setVisibleIds((prev) => new Set([...prev, ...newIds]));
      }, 50);
    }
  }, [players]);

  const handleCopy = () => {
    if (!roomCode) return;
    navigator.clipboard.writeText(roomCode).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleStartGame = () => {
    setGameState("playing");
    navigate("host-view");
  };

  const handleLeaveRoom = () => {
    if (role === "host") {
      if (confirm("Завершить комнату? Все игроки будут отключены.")) {
        resetGame();
        navigate("org-dashboard");
      }
    } else {
      navigate("participant-dashboard");
    }
  };

  const displayCode = roomCode || "------";

  return (
    <div className="min-h-screen bg-bg flex flex-col overflow-hidden relative">
      {/* Background glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[600px] rounded-full bg-violet-700 opacity-[0.07] blur-[180px]" />
      </div>

      {/* Logo bar */}
      <div className="relative z-10 flex items-center justify-between px-6 py-6 border-b border-border">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-violet-600 flex items-center justify-center">
            <Zap size={16} className="text-white" fill="white" />
          </div>
          <span className="text-xl font-bold text-white font-display">
            QuizFlow
          </span>
        </div>

        {/* Кнопка выхода */}
        <button
          onClick={handleLeaveRoom}
          className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border text-muted hover:text-white hover:bg-surface-2 text-sm transition-colors"
        >
          <LogOut size={14} />
          {role === "host" ? "Завершить" : "Выйти"}
        </button>
      </div>

      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-8 py-12">
        {/* Название активного квиза */}
        {activeQuiz && (
          <div className="mb-6 text-center">
            <p className="text-xs uppercase tracking-widest text-muted mb-2">
              Активный квиз
            </p>
            <h2 className="text-2xl font-bold text-white font-display">
              {activeQuiz.title}
            </h2>
          </div>
        )}

        {/* Room code */}
        <div className="text-center mb-12">
          <p className="text-muted text-sm uppercase tracking-widest mb-4">
            Код комнаты
          </p>
          <div className="flex items-center gap-4 mb-4">
            <span
              className="font-mono-code font-bold text-white"
              style={{
                fontSize: "clamp(56px, 8vw, 96px)",
                letterSpacing: "0.08em",
              }}
            >
              {displayCode}
            </span>
            <button
              onClick={handleCopy}
              className={`flex items-center gap-2 px-4 py-3 rounded-2xl border text-sm font-medium transition-all ${
                copied
                  ? "bg-green-500/20 border-green-500/40 text-green-400"
                  : "bg-surface border-border text-muted hover:text-white hover:border-white/30"
              }`}
            >
              {copied ? <Check size={16} /> : <Copy size={16} />}
              {copied ? "Скопировано" : "Копировать"}
            </button>
          </div>
          <p className="text-muted text-base">
            Присоединяйтесь на{" "}
            <span className="text-violet-400 font-medium">
              quizflow.app/join
            </span>
          </p>
        </div>

        {/* Participants */}
        <div className="w-full max-w-3xl">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <Users size={16} className="text-muted" />
              <span className="text-sm text-muted">
                Участников:{" "}
                <span className="text-white font-semibold">
                  {players.length}
                </span>
              </span>
            </div>

            {/* Кнопка добавления тестового игрока (только для хоста) */}
            {role === "host" && (
              <button
                onClick={() => addTestPlayer()}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-xs text-muted hover:text-white hover:border-violet-500/50 transition-all"
              >
                <UserPlus size={12} />+ Тестовый игрок
              </button>
            )}
          </div>

          {players.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 rounded-2xl bg-surface border border-border flex items-center justify-center mx-auto mb-4">
                <Users size={24} className="text-muted" />
              </div>
              <p className="text-muted text-sm">Пока никто не присоединился</p>
              <p className="text-muted/60 text-xs mt-1">
                Поделитесь кодом комнаты с участниками
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-4">
              {players.map((p) => {
                const isVisible = visibleIds.has(p.id);
                const isCurrentUser = p.id === `user-${user.email}`;
                return (
                  <div
                    key={p.id}
                    className="flex flex-col items-center gap-2 relative"
                    style={{
                      opacity: isVisible ? 1 : 0,
                      transform: isVisible ? "scale(1)" : "scale(0.5)",
                      transition: "opacity 0.4s ease, transform 0.4s ease",
                    }}
                  >
                    {isCurrentUser && (
                      <div className="absolute -top-1 -right-1 bg-violet-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full border-2 border-bg z-10">
                        ВЫ
                      </div>
                    )}
                    <div
                      className={`w-14 h-14 rounded-2xl ${p.color || "bg-violet-500"} flex items-center justify-center text-2xl shadow-lg`}
                    >
                      {p.avatar || "👤"}
                    </div>
                    <span className="text-xs text-white/70 text-center leading-tight max-w-full truncate px-1">
                      {p.name}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Bottom action */}
      <div className="relative z-10 flex justify-center pb-10 px-8">
        {role === "host" ? (
          <button
            onClick={handleStartGame}
            disabled={players.length === 0}
            className={`flex items-center gap-3 font-bold px-10 py-4 rounded-2xl text-lg transition-all shadow-xl ${
              players.length === 0
                ? "bg-surface-2 text-muted cursor-not-allowed shadow-none"
                : "bg-violet-600 hover:bg-violet-700 text-white shadow-violet-600/30 hover:shadow-violet-600/40"
            }`}
          >
            <Play size={22} fill="white" />
            Начать игру {players.length > 0 && `(${players.length})`}
          </button>
        ) : (
          <div className="text-center">
            <div className="flex items-center gap-3 text-muted text-base">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              Ожидайте начала...
            </div>
            <p className="text-muted/60 text-sm mt-2">
              Организатор запустит игру
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
