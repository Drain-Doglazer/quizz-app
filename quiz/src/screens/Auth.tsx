import { Eye, EyeOff, Zap } from "lucide-react";
import { useState } from "react";
import type { UserProfile } from "../App";

type Tab = "login" | "register";
type Role = "organizer" | "participant";

interface AuthProps {
  onLogin: (user: UserProfile) => void;
}

export default function Auth({ onLogin }: AuthProps) {
  const [tab, setTab] = useState<Tab>("login");
  const [role, setRole] = useState<Role>("participant");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Базовая валидация
    if (!email || !password) {
      setError("Заполните email и пароль");
      return;
    }
    if (tab === "register" && !name) {
      setError("Введите ваше имя");
      return;
    }

    setError("");
    setLoading(true);

    try {
      // Выбираем нужный endpoint в зависимости от вкладки
      const endpoint =
        tab === "login"
          ? "http://localhost:3001/api/auth/login"
          : "http://localhost:3001/api/auth/register";

      console.log("🚀 Отправка запроса на:", endpoint);

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, name, role }),
      });

      const data = await response.json();
      console.log("📦 Ответ сервера:", data);

      if (!response.ok) {
        throw new Error(data.message || "Произошла ошибка");
      }

      // Успех! Сохраняем токен и данные пользователя в браузере
      localStorage.setItem("auth_token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      // Передаем данные в App.tsx, чтобы переключить экран на дашборд
      onLogin(data.user);
    } catch (err: any) {
      console.error("❌ Ошибка авторизации:", err);
      setError(err.message || "Ошибка сети. Убедитесь, что сервер запущен.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[700px] h-[500px] rounded-full bg-violet-600 opacity-[0.08] blur-[140px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[400px] h-[400px] rounded-full bg-violet-400 opacity-[0.05] blur-[120px] pointer-events-none" />

      <div className="relative w-full max-w-[480px]">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2.5">
            <div className="w-11 h-11 rounded-xl bg-violet-600 flex items-center justify-center shadow-lg shadow-violet-600/30">
              <Zap size={20} className="text-white" fill="white" />
            </div>
            <span className="text-3xl font-bold text-white font-display">
              QuizFlow
            </span>
          </div>
          <p className="text-muted text-sm mt-2">
            Создавайте и проводите квизы
          </p>
        </div>

        <div className="bg-surface border border-border rounded-2xl p-8 shadow-2xl shadow-black/40">
          {/* Tabs */}
          <div className="flex border-b border-border mb-6">
            {(["login", "register"] as Tab[]).map((t) => (
              <button
                key={t}
                onClick={() => {
                  setTab(t);
                  setError("");
                }}
                className={`flex-1 pb-3 text-sm font-medium transition-colors relative ${
                  tab === t ? "text-white" : "text-muted hover:text-white/70"
                }`}
              >
                {t === "login" ? "Вход" : "Регистрация"}
                {tab === t && (
                  <span className="absolute bottom-0 left-1/4 right-1/4 h-0.5 bg-violet-500 rounded-full" />
                )}
              </button>
            ))}
          </div>

          {/* Role switcher */}
          <div className="flex gap-1.5 mb-6 p-1 bg-bg rounded-xl border border-border">
            {(
              [
                ["participant", "Я участник"],
                ["organizer", "Я организатор"],
              ] as [Role, string][]
            ).map(([r, label]) => (
              <button
                key={r}
                onClick={() => setRole(r)}
                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                  role === r
                    ? "bg-violet-600 text-white shadow-md shadow-violet-600/30"
                    : "text-muted hover:text-white/70"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {tab === "register" && (
              <div>
                <label className="block text-xs font-medium text-muted mb-1.5 uppercase tracking-wider">
                  Имя
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Алексей Иванов"
                  className="w-full h-12 px-4 bg-bg border border-border rounded-xl text-white placeholder-muted/50 focus:outline-none focus:border-violet-500 transition-colors text-sm"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-muted mb-1.5 uppercase tracking-wider">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className={`w-full h-12 px-4 bg-bg border rounded-xl text-white placeholder-muted/50 focus:outline-none focus:border-violet-500 transition-colors text-sm ${
                  error ? "border-red-500" : "border-border"
                }`}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-muted mb-1.5 uppercase tracking-wider">
                Пароль
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className={`w-full h-12 px-4 pr-12 bg-bg border rounded-xl text-white placeholder-muted/50 focus:outline-none focus:border-violet-500 transition-colors text-sm ${
                    error ? "border-red-500" : "border-border"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted hover:text-white/70 transition-colors"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <p className="text-red-400 text-xs bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer group">
                <div
                  onClick={() => setRemember(!remember)}
                  className={`w-4 h-4 rounded border flex items-center justify-center transition-all cursor-pointer ${
                    remember
                      ? "bg-violet-600 border-violet-600"
                      : "border-border group-hover:border-violet-500"
                  }`}
                >
                  {remember && (
                    <span className="text-white text-[10px]">✓</span>
                  )}
                </div>
                <span className="text-sm text-muted">Запомнить меня</span>
              </label>
              {tab === "login" && (
                <button
                  type="button"
                  className="text-sm text-violet-400 hover:text-violet-300 transition-colors"
                >
                  Забыли пароль?
                </button>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 bg-violet-600 hover:bg-violet-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-violet-600/20 mt-2"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Загрузка...
                </>
              ) : tab === "login" ? (
                "Войти"
              ) : (
                "Создать аккаунт"
              )}
            </button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center">
              <span className="px-4 bg-surface text-muted text-xs">или</span>
            </div>
          </div>

          <button className="w-full h-11 border border-border rounded-xl text-sm text-white/80 hover:bg-surface-2 transition-colors flex items-center justify-center gap-3 hover:border-white/20">
            <svg width="18" height="18" viewBox="0 0 18 18">
              <path
                fill="#4285F4"
                d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z"
              />
              <path
                fill="#34A853"
                d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z"
              />
              <path
                fill="#FBBC05"
                d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z"
              />
              <path
                fill="#EA4335"
                d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z"
              />
            </svg>
            Войти через Google
          </button>

          <p className="text-center text-sm text-muted mt-6">
            {tab === "login" ? "Нет аккаунта? " : "Уже есть аккаунт? "}
            <button
              onClick={() => {
                setTab(tab === "login" ? "register" : "login");
                setError("");
              }}
              className="text-violet-400 hover:text-violet-300 transition-colors font-medium"
            >
              {tab === "login" ? "Зарегистрироваться" : "Войти"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
