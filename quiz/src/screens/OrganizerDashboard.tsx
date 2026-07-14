import {
  BookOpen,
  Clock,
  Copy,
  Edit3,
  FileText,
  Loader2,
  MoreHorizontal,
  Play,
  Plus,
  Trash2
} from "lucide-react";
import { useEffect, useState } from "react";
import type { Screen, UserProfile } from "../App";
import Topbar from "../components/Topbar";
import { useQuiz } from "../context/QuizContext";

type Filter = "all" | "draft" | "active" | "finished";

const COLOR_PALETTE = [
  "#7C3AED",
  "#0EA5E9",
  "#10B981",
  "#F59E0B",
  "#EF4444",
  "#EC4899",
  "#8B5CF6",
  "#14B8A6",
];

const getColorForId = (id: string): string => {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash << 5) - hash + id.charCodeAt(i);
    hash |= 0;
  }
  return COLOR_PALETTE[Math.abs(hash) % COLOR_PALETTE.length];
};

const STATUS_CONFIG: Record<string, { label: string; classes: string }> = {
  draft: {
    label: "Черновик",
    classes: "bg-surface-2 text-muted border-border",
  },
  active: {
    label: "Активен",
    classes: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  },
  finished: {
    label: "Завершён",
    classes: "bg-green-500/10 text-green-400 border-green-500/20",
  },
};

interface Props {
  user: UserProfile;
  onLogout: () => void;
  navigate: (s: Screen) => void;
}

export default function OrganizerDashboard({
  user,
  onLogout,
  navigate,
}: Props) {
  const { deleteQuiz, setEditingQuiz, setActiveQuiz } = useQuiz();

  // Состояния для загрузки данных из БД
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Filter>("all");
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  // Загружаем квизы из базы данных при открытии страницы
  useEffect(() => {
    const fetchQuizzes = async () => {
      try {
        setLoading(true);
        const response = await fetch("http://localhost:3001/api/quizzes");
        const data = await response.json();

        if (data.success) {
          setQuizzes(data.quizzes);
        }
      } catch (error) {
        console.error("❌ Ошибка загрузки квизов:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchQuizzes();
  }, []);

  // Фильтрация квизов
  const visible = quizzes.filter((q) => {
    if (filter === "all") return true;
    if (filter === "finished") return q.status === "finished";
    return q.status === filter;
  });

  // 📊 Вычисляем статистику (вынесено из filter, чтобы не ломать логику)
  const stats = {
    total: quizzes.length,
    drafts: quizzes.filter((q) => q.status === "draft").length,
    active: quizzes.filter((q) => q.status === "active").length,
    finished: quizzes.filter((q) => q.status === "finished").length,
    totalQuestions: quizzes.reduce(
      (sum, q) => sum + (q.questions?.length || 0),
      0,
    ),
  };

  const handleEdit = async (quizId: string) => {
    try {
      const response = await fetch(
        `http://localhost:3001/api/quizzes/${quizId}`,
      );
      const data = await response.json();

      if (data.success) {
        setEditingQuiz(data.quiz);
        navigate("quiz-builder");
      } else {
        alert("❌ Ошибка загрузки квиза: " + data.message);
      }
    } catch (error) {
      console.error("Ошибка при загрузке квиза:", error);
      alert("❌ Не удалось загрузить квиз");
    }
  };

  const handleLaunch = (quizId: string) => {
    const quiz = quizzes.find((q) => q.id === quizId);
    if (quiz) {
      setActiveQuiz(quiz);
      navigate("lobby-host");
    }
  };

  const handleDuplicate = (quizId: string) => {
    const quiz = quizzes.find((q) => q.id === quizId);
    if (quiz) {
      const duplicate = {
        ...quiz,
        id: crypto.randomUUID(),
        title: `${quiz.title} (копия)`,
        status: "draft",
      };
      setQuizzes((prev) => [duplicate, ...prev]);
    }
  };

  const handleDelete = (quizId: string) => {
    if (confirm("Удалить этот квиз?")) {
      setQuizzes((prev) => prev.filter((q) => q.id !== quizId));
      deleteQuiz(quizId);
    }
  };

  return (
    <div className="min-h-screen bg-bg">
      <Topbar user={user} onLogout={onLogout} navigate={navigate} />

      <main className="pt-16">
        <div className="max-w-7xl mx-auto px-8 py-10">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-white font-display">
                Мои квизы
              </h1>
              <p className="text-muted text-sm mt-1">
                {loading
                  ? "Загрузка..."
                  : `${quizzes.length} ${quizzes.length === 1 ? "квиз создан" : "квизов создано"}`}
              </p>
            </div>
            <button
              onClick={() => navigate("quiz-builder")}
              className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white font-semibold px-5 py-3 rounded-xl transition-all shadow-lg shadow-violet-600/20 hover:shadow-violet-600/30"
            >
              <Plus size={18} />
              Создать
            </button>
          </div>

          {/* 📊 Блок статистики */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-surface border border-border rounded-2xl p-5 hover:border-violet-500/40 transition-all">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center">
                  <BookOpen size={20} className="text-violet-400" />
                </div>
                <span className="text-xs font-medium text-muted uppercase tracking-wider">
                  Всего квизов
                </span>
              </div>
              <p className="text-3xl font-bold text-white font-display">
                {stats.total}
              </p>
            </div>

            <div className="bg-surface border border-border rounded-2xl p-5 hover:border-yellow-500/40 transition-all">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-yellow-500/10 flex items-center justify-center">
                  <Clock size={20} className="text-yellow-400" />
                </div>
                <span className="text-xs font-medium text-muted uppercase tracking-wider">
                  Черновики
                </span>
              </div>
              <p className="text-3xl font-bold text-white font-display">
                {stats.drafts}
              </p>
            </div>

            <div className="bg-surface border border-border rounded-2xl p-5 hover:border-blue-500/40 transition-all">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                  <Play size={20} className="text-blue-400" />
                </div>
                <span className="text-xs font-medium text-muted uppercase tracking-wider">
                  Активные
                </span>
              </div>
              <p className="text-3xl font-bold text-white font-display">
                {stats.active}
              </p>
            </div>

            <div className="bg-surface border border-border rounded-2xl p-5 hover:border-green-500/40 transition-all">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center">
                  <FileText size={20} className="text-green-400" />
                </div>
                <span className="text-xs font-medium text-muted uppercase tracking-wider">
                  Всего вопросов
                </span>
              </div>
              <p className="text-3xl font-bold text-white font-display">
                {stats.totalQuestions}
              </p>
            </div>
          </div>

          {/* Filter tabs (исправлено completed на finished) */}
          <div className="flex gap-1 mb-8 bg-surface border border-border rounded-xl p-1 w-fit">
            {(
              [
                ["all", "Все"],
                ["draft", "Черновики"],
                ["active", "Активные"],
                ["finished", "Завершённые"],
              ] as [Filter, string][]
            ).map(([f, label]) => (
              <button
                key={f}
                onClick={() => setFilter(f as Filter)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  filter === f
                    ? "bg-surface-2 text-white"
                    : "text-muted hover:text-white/70"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Индикатор загрузки */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-24">
              <Loader2
                size={40}
                className="text-violet-500 animate-spin mb-4"
              />
              <p className="text-muted">
                Загружаем ваши квизы из базы данных...
              </p>
            </div>
          ) : visible.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {visible.map((quiz) => {
                const color = getColorForId(quiz.id);
                const statusKey =
                  quiz.status === "finished" ? "finished" : quiz.status;
                const config = STATUS_CONFIG[statusKey] || STATUS_CONFIG.draft;

                return (
                  <div
                    key={quiz.id}
                    className="bg-surface border border-border rounded-2xl overflow-hidden hover:border-violet-500/40 transition-all group cursor-pointer"
                    onClick={() => setOpenMenu(null)}
                  >
                    <div
                      className="h-2 w-full"
                      style={{ backgroundColor: color }}
                    />
                    <div className="p-5">
                      <div className="flex items-start justify-between mb-3">
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                          style={{ backgroundColor: color + "20" }}
                        >
                          <BookOpen size={18} style={{ color }} />
                        </div>
                        <div className="relative">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenMenu(
                                openMenu === quiz.id ? null : quiz.id,
                              );
                            }}
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-muted hover:text-white hover:bg-surface-2 transition-colors"
                          >
                            <MoreHorizontal size={16} />
                          </button>
                          {openMenu === quiz.id && (
                            <>
                              <div
                                className="fixed inset-0 z-30"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setOpenMenu(null);
                                }}
                              />
                              <div className="absolute right-0 top-full mt-1 w-44 bg-surface-2 border border-border rounded-xl overflow-hidden shadow-xl z-40">
                                {[
                                  {
                                    icon: Edit3,
                                    label: "Редактировать",
                                    action: () => handleEdit(quiz.id),
                                  },
                                  {
                                    icon: Copy,
                                    label: "Дублировать",
                                    action: () => handleDuplicate(quiz.id),
                                  },
                                  {
                                    icon: Play,
                                    label: "Запустить",
                                    action: () => handleLaunch(quiz.id),
                                  },
                                  {
                                    icon: Trash2,
                                    label: "Удалить",
                                    action: () => handleDelete(quiz.id),
                                    danger: true,
                                  },
                                ].map(
                                  ({ icon: Icon, label, action, danger }) => (
                                    <button
                                      key={label}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        action();
                                        setOpenMenu(null);
                                      }}
                                      className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-sm transition-colors ${
                                        danger
                                          ? "text-red-400 hover:bg-red-500/10"
                                          : "text-white/80 hover:bg-border/40"
                                      }`}
                                    >
                                      <Icon size={14} />
                                      {label}
                                    </button>
                                  ),
                                )}
                              </div>
                            </>
                          )}
                        </div>
                      </div>

                      <h3 className="font-semibold text-white text-base mb-3 leading-snug group-hover:text-violet-200 transition-colors">
                        {quiz.title}
                      </h3>

                      <div className="flex items-center gap-3 flex-wrap">
                        <span
                          className={`text-xs font-medium px-2.5 py-1 rounded-full border ${config.classes}`}
                        >
                          {config.label}
                        </span>
                        <span className="text-xs text-muted flex items-center gap-1">
                          <BookOpen size={11} />
                          {quiz.questions?.length || 0} вопросов
                        </span>
                        {quiz.category && (
                          <span className="text-xs text-muted">
                            {quiz.category}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <div className="w-20 h-20 rounded-2xl bg-surface border border-border flex items-center justify-center mb-6">
                <BookOpen size={32} className="text-muted" />
              </div>
              <h3 className="text-xl font-semibold text-white font-display mb-2">
                {filter === "all" ? "Квизов пока нет" : "Ничего не найдено"}
              </h3>
              <p className="text-muted text-sm mb-6 max-w-xs">
                {filter === "all"
                  ? "Создайте свой первый квиз и начните проводить интерактивные игры"
                  : `В категории "${filter}" пока нет квизов`}
              </p>
              <button
                onClick={() => navigate("quiz-builder")}
                className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white font-semibold px-5 py-3 rounded-xl transition-all"
              >
                <Plus size={18} />
                Создать первый квиз
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
