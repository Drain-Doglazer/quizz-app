import { BookOpen, CheckCircle, Clock, LogOut, Mail } from "lucide-react";
import type { Screen, UserProfile } from "../App";

interface Props {
  user: UserProfile;
  onLogout: () => void;
  navigate: (s: Screen) => void;
}

export default function Profile({ user, onLogout, navigate }: Props) {
  // TODO: Здесь можно загрузить реальную статистику пользователя с сервера
  // Пока используем заглушки
  const stats = {
    quizzesCreated: 8,
    totalQuestions: 24,
    activeQuizzes: 0,
    // Для участника были бы: quizzesPlayed, totalScore, rank
  };

  return (
    <div className="min-h-screen bg-bg">
      {/* Header */}
      <div className="bg-surface border-b border-border">
        <div className="max-w-7xl mx-auto px-8 py-6">
          <h1 className="text-3xl font-bold text-white font-display">
            Профиль
          </h1>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Левая колонка - Информация о пользователе */}
          <div className="lg:col-span-1">
            <div className="bg-surface border border-border rounded-2xl p-6 mb-6">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-20 h-20 rounded-2xl bg-violet-600 flex items-center justify-center text-white text-3xl font-bold">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">{user.name}</h2>
                  <p className="text-sm text-muted capitalize">
                    {user.role === "organizer" ? "Организатор" : "Участник"}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-3 text-sm">
                  <Mail size={18} className="text-muted" />
                  <span className="text-white/80">{user.email}</span>
                </div>
                {/* Здесь можно добавить дату регистрации, телефон и т.д. */}
              </div>
            </div>

            <button
              onClick={onLogout}
              className="w-full flex items-center justify-center gap-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-xl px-4 py-3 transition-all"
            >
              <LogOut size={18} />
              Выйти из аккаунта
            </button>
          </div>

          {/* Правая колонка - Статистика */}
          <div className="lg:col-span-2">
            {user.role === "organizer" ? (
              <>
                <h3 className="text-xl font-bold text-white mb-6">
                  Статистика организатора
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div className="bg-surface border border-border rounded-2xl p-6">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center">
                        <BookOpen size={20} className="text-violet-400" />
                      </div>
                      <span className="text-sm text-muted">Всего квизов</span>
                    </div>
                    <p className="text-3xl font-bold text-white">
                      {stats.quizzesCreated}
                    </p>
                  </div>

                  <div className="bg-surface border border-border rounded-2xl p-6">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-xl bg-yellow-500/10 flex items-center justify-center">
                        <Clock size={20} className="text-yellow-400" />
                      </div>
                      <span className="text-sm text-muted">Черновиков</span>
                    </div>
                    <p className="text-3xl font-bold text-white">
                      {stats.quizzesCreated}
                    </p>
                  </div>

                  <div className="bg-surface border border-border rounded-2xl p-6">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                        <CheckCircle size={20} className="text-blue-400" />
                      </div>
                      <span className="text-sm text-muted">
                        Активных квизов
                      </span>
                    </div>
                    <p className="text-3xl font-bold text-white">
                      {stats.activeQuizzes}
                    </p>
                  </div>

                  <div className="bg-surface border border-border rounded-2xl p-6">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center">
                        <BookOpen size={20} className="text-green-400" />
                      </div>
                      <span className="text-sm text-muted">Всего вопросов</span>
                    </div>
                    <p className="text-3xl font-bold text-white">
                      {stats.totalQuestions}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => navigate("org-dashboard")}
                  className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white font-semibold px-6 py-3 rounded-xl transition-all"
                >
                  <BookOpen size={18} />
                  Перейти к моим квизам
                </button>
              </>
            ) : (
              <>
                <h3 className="text-xl font-bold text-white mb-6">
                  Статистика участника
                </h3>

                <div className="bg-surface border border-border rounded-2xl p-8 text-center">
                  <p className="text-muted mb-4">
                    Здесь будет статистика ваших прохождений квизов
                  </p>
                  <button
                    onClick={() => navigate("participant-dashboard")}
                    className="text-violet-400 hover:text-violet-300 font-medium"
                  >
                    Перейти к доступным квизам →
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
