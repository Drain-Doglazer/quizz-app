import {
  AlertCircle,
  Check,
  CheckSquare,
  Circle,
  Clock,
  Eye,
  GripVertical,
  Play,
  Plus,
  Save,
  Star,
  ToggleLeft,
  Trash2,
  Upload,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Screen, UserProfile } from "../App";
import { useQuiz } from "../context/QuizContext";

type QuestionType = "single" | "multiple" | "truefalse";

interface Answer {
  id: string;
  text: string;
  correct: boolean;
}

interface Question {
  id: string;
  type: QuestionType;
  text: string;
  image?: string; // <-- ДОБАВЬ ЭТО ПОЛЕ
  answers: Answer[];
  timeLimit: number;
  points: number;
}

const makeAnswer = (text: string, correct = false): Answer => ({
  id: Math.random().toString(36).slice(2),
  text,
  correct,
});

const INITIAL_QUESTIONS: Question[] = [
  {
    id: "q1",
    type: "single",
    text: "Какая планета ближайшая к Солнцу?",
    answers: [
      makeAnswer("Меркурий", true),
      makeAnswer("Венера"),
      makeAnswer("Земля"),
      makeAnswer("Марс"),
    ],
    timeLimit: 20,
    points: 100,
  },
  {
    id: "q2",
    type: "multiple",
    text: "Выберите столицы европейских стран",
    answers: [
      makeAnswer("Лондон", true),
      makeAnswer("Берлин", true),
      makeAnswer("Торонто"),
      makeAnswer("Москва", true),
    ],
    timeLimit: 30,
    points: 200,
  },
  {
    id: "q3",
    type: "truefalse",
    text: "Земля вращается вокруг Солнца",
    answers: [makeAnswer("Правда", true), makeAnswer("Ложь")],
    timeLimit: 15,
    points: 100,
  },
];

const TYPE_ICONS: Record<QuestionType, typeof Circle> = {
  single: Circle,
  multiple: CheckSquare,
  truefalse: ToggleLeft,
};

const TYPE_LABELS: Record<QuestionType, string> = {
  single: "Один правильный",
  multiple: "Несколько правильных",
  truefalse: "Правда / Ложь",
};

interface Props {
  user: UserProfile;
  onLogout: () => void;
  navigate: (s: Screen) => void;
}

export default function QuizBuilder({ user, onLogout, navigate }: Props) {
  const { addQuiz, setActiveQuiz, editingQuiz, setEditingQuiz } = useQuiz();

  const [quizName, setQuizName] = useState("Новый квиз");
  const [editingName, setEditingName] = useState(false);
  const [questions, setQuestions] = useState<Question[]>(INITIAL_QUESTIONS);
  const [selected, setSelected] = useState(0);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOver, setDragOver] = useState<number | null>(null);
  const [showValidation, setShowValidation] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (editingQuiz) {
      setQuizName(editingQuiz.title);
      setQuestions(
        editingQuiz.questions.map((q: any) => ({
          id: q.id,
          type: q.type || "single",
          text: q.text,
          image: q.image,
          answers: q.options.map((option: string, idx: number) => ({
            id: Math.random().toString(36).slice(2),
            text: option,
            correct: Array.isArray(q.correct)
              ? q.correct.includes(idx)
              : q.correct === idx,
          })),
          timeLimit: q.timeLimit || 20,
          points: q.points || 100,
        })),
      );
      setSelected(0);
    }
  }, [editingQuiz]);

  const q = questions[selected];

  const validation = useMemo(() => {
    const errors: string[] = [];
    if (!quizName.trim()) errors.push("Введите название квиза");
    if (questions.length === 0) errors.push("Добавьте хотя бы один вопрос");

    questions.forEach((item, idx) => {
      if (!item.text.trim()) errors.push(`Вопрос ${idx + 1}: нет текста`);
      if (item.answers.length < 2)
        errors.push(`Вопрос ${idx + 1}: нужно минимум 2 варианта ответа`);
      if (!item.answers.some((a) => a.correct))
        errors.push(`Вопрос ${idx + 1}: не выбран правильный ответ`);
      if (item.answers.some((a) => !a.text.trim()))
        errors.push(`Вопрос ${idx + 1}: есть пустой вариант ответа`);
    });

    return errors;
  }, [quizName, questions]);

  const isValid = validation.length === 0;

  const updateQ = (patch: Partial<Question>) => {
    setQuestions((qs) =>
      qs.map((item, i) => (i === selected ? { ...item, ...patch } : item)),
    );
  };

  const updateAnswer = (aid: string, patch: Partial<Answer>) => {
    updateQ({
      answers: q.answers.map((a) => (a.id === aid ? { ...a, ...patch } : a)),
    });
  };

  const toggleCorrect = (aid: string) => {
    if (q.type === "single" || q.type === "truefalse") {
      updateQ({
        answers: q.answers.map((a) => ({ ...a, correct: a.id === aid })),
      });
    } else {
      updateAnswer(aid, {
        correct: !q.answers.find((a) => a.id === aid)!.correct,
      });
    }
  };

  const addQuestion = () => {
    const newQ: Question = {
      id: Math.random().toString(36).slice(2),
      type: "single",
      text: "",
      answers: [makeAnswer(""), makeAnswer(""), makeAnswer(""), makeAnswer("")],
      timeLimit: 20,
      points: 100,
    };
    setQuestions((qs) => [...qs, newQ]);
    setSelected(questions.length);
  };

  const deleteQuestion = (idx: number) => {
    if (questions.length === 1) return;
    setQuestions((qs) => qs.filter((_, i) => i !== idx));
    setSelected(Math.min(selected, questions.length - 2));
  };

  const handleDrop = (toIdx: number) => {
    if (dragIndex === null || dragIndex === toIdx) return;
    const qs = [...questions];
    const [item] = qs.splice(dragIndex, 1);
    qs.splice(toIdx, 0, item);
    setQuestions(qs);
    setSelected(toIdx);
    setDragIndex(null);
    setDragOver(null);
  };

  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    questionId: string,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("image", file);

    try {
      console.log("📤 Загрузка изображения...");
      const response = await fetch("http://localhost:3001/api/upload", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();
      if (result.success) {
        console.log("✅ Изображение загружено:", result.url);
        // Обновляем вопрос, добавляя URL картинки
        updateQ({ image: result.url });
      } else {
        alert("❌ Ошибка загрузки: " + result.message);
      }
    } catch (error) {
      console.error("💥 Ошибка сети при загрузке:", error);
      alert("❌ Не удалось загрузить изображение");
    }
  };

  // ✅ ИСПРАВЛЕННАЯ ФУНКЦИЯ СОХРАНЕНИЯ
  const handleSave = async () => {
    console.log("🖱️ Клик по кнопке Сохранить! isValid =", isValid);

    // 1. Проверка валидации
    if (!isValid) {
      alert(
        "⚠️ КВИЗ НЕ ГОТОВ!\n\nИсправь ошибки:\n• " + validation.join("\n• "),
      );
      return;
    }

    const userStr = localStorage.getItem("user");
    const currentUserId = userStr ? JSON.parse(userStr).id : null;

    console.log("🚀 Начинаем сохранение...");
    const quizData = {
      title: quizName.trim(),
      description: `${questions.length} вопросов • ${questions.reduce((sum, q) => sum + q.points, 0)} баллов`,
      category: "Общие знания",
      organizerId: currentUserId,
      questions: questions.map((q) => ({
        text: q.text,
        type: q.type,
        options: q.answers.map((a) => a.text),
        correct:
          q.type === "multiple"
            ? q.answers
                .map((a, i) => (a.correct ? i : -1))
                .filter((i) => i !== -1)
            : q.answers.findIndex((a) => a.correct),
        timeLimit: q.timeLimit,
        points: q.points,
        image: q.image, // 🆕 ВОТ ЭТА СТРОКА! Отправляем картинку на сервер
      })),
    };

    console.log("📦 Данные для отправки:", quizData);

    try {
      const response = await fetch("http://localhost:3001/api/quizzes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(quizData),
      });

      const result = await response.json();

      if (result.success) {
        addQuiz({
          id: result.quiz.id,
          title: result.quiz.title,
          description: result.quiz.description,
          category: result.quiz.category,
          questions: result.quiz.questions.map((q: any) => ({
            id: q.id,
            text: q.text,
            type: q.type,
            options: q.options,
            correct: q.correct,
            timeLimit: q.timeLimit,
            points: q.points,
            image: q.image, // 🆕 И здесь сохраняем в локальный контекст
          })),
          status: "draft" as const,
        });

        alert("✅ УСПЕХ! Квиз сохранён в базу данных.");
        navigate("org-dashboard");
      } else {
        alert("❌ ОШИБКА СЕРВЕРА: " + result.message);
      }
    } catch (error) {
      console.error("💥 КРИТИЧЕСКАЯ ОШИБКА СЕТИ:", error);
      alert("❌ СЕРВЕР НЕ ОТВЕЧАЕТ!\n\nУбедись, что бэкенд запущен.");
    }
  };

  const handleLaunch = () => {
    if (!isValid) {
      setShowValidation(true);
      setTimeout(() => setShowValidation(false), 4000);
      return;
    }

    const quizData = {
      id: crypto.randomUUID(),
      title: quizName.trim(),
      description: `${questions.length} вопросов`,
      category: "Общие знания",
      questions: questions.map((q) => ({
        id: q.id,
        text: q.text,
        type: q.type,
        options: q.answers.map((a) => a.text),
        correct:
          q.type === "multiple"
            ? q.answers
                .map((a, i) => (a.correct ? i : -1))
                .filter((i) => i !== -1)
            : q.answers.findIndex((a) => a.correct),
        timeLimit: q.timeLimit,
        points: q.points,
      })),
      status: "active" as const,
      code: Math.random().toString(36).substring(2, 8).toUpperCase(),
    };

    setActiveQuiz(quizData);
    navigate("lobby-host");
  };

  return (
    <div className="min-h-screen bg-bg flex flex-col">
      <div className="fixed top-0 left-0 right-0 z-50 h-16 bg-surface/90 backdrop-blur-xl border-b border-border flex items-center px-6 gap-4">
        <button
          onClick={() => navigate("org-dashboard")}
          className="flex items-center gap-2"
        >
          <div className="w-7 h-7 rounded-lg bg-violet-600 flex items-center justify-center text-white text-xs font-bold font-display">
            Q
          </div>
        </button>

        <div className="flex-1">
          {editingName ? (
            <input
              ref={nameRef}
              value={quizName}
              onChange={(e) => setQuizName(e.target.value)}
              onBlur={() => setEditingName(false)}
              onKeyDown={(e) => e.key === "Enter" && setEditingName(false)}
              autoFocus
              className="bg-transparent text-white font-semibold text-sm focus:outline-none border-b border-violet-500 pb-0.5 w-64"
            />
          ) : (
            <button
              onClick={() => setEditingName(true)}
              className="text-white font-semibold text-sm hover:text-violet-300 transition-colors"
            >
              {quizName}
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border text-white/70 hover:text-white hover:bg-surface-2 text-sm transition-colors">
            <Eye size={15} />
            Предпросмотр
          </button>

          <button
            onClick={handleSave}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm transition-all cursor-pointer ${
              isValid
                ? "border-green-500/50 text-green-400 hover:bg-green-500/10 bg-green-500/5"
                : "border-red-500/50 text-red-400 hover:bg-red-500/10 bg-red-500/5"
            }`}
          >
            <Save size={15} />
            Сохранить
          </button>

          <button
            onClick={handleLaunch}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-semibold text-sm transition-all shadow-md shadow-violet-600/20"
          >
            <Play size={15} />
            Запустить
          </button>
        </div>
      </div>

      {showValidation && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-red-500/90 backdrop-blur text-white px-6 py-3 rounded-xl shadow-lg flex items-center gap-3 animate-in fade-in slide-in-from-top-4">
          <AlertCircle size={18} />
          <div>
            <p className="font-semibold text-sm">Квиз не готов к сохранению</p>
            <p className="text-xs text-white/80">{validation[0]}</p>
          </div>
        </div>
      )}

      <div className="pt-16 flex flex-1 h-screen overflow-hidden">
        <div className="w-80 shrink-0 border-r border-border bg-surface flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
            {questions.map((item, idx) => {
              const Icon = TYPE_ICONS[item.type];
              const isDragging = dragIndex === idx;
              const isOver = dragOver === idx;
              return (
                <div
                  key={item.id}
                  draggable
                  onDragStart={() => setDragIndex(idx)}
                  onDragEnd={() => {
                    setDragIndex(null);
                    setDragOver(null);
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOver(idx);
                  }}
                  onDrop={() => handleDrop(idx)}
                  onClick={() => setSelected(idx)}
                  className={`flex items-center gap-2.5 p-3 rounded-xl cursor-pointer transition-all group ${
                    selected === idx
                      ? "bg-violet-600/20 border border-violet-500/40"
                      : "hover:bg-surface-2 border border-transparent"
                  } ${isDragging ? "opacity-40" : ""} ${
                    isOver ? "border-violet-500/60 bg-violet-600/10" : ""
                  }`}
                >
                  <GripVertical
                    size={14}
                    className="text-muted shrink-0 cursor-grab active:cursor-grabbing"
                  />
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 font-mono-code ${
                      selected === idx
                        ? "bg-violet-600 text-white"
                        : "bg-surface-2 text-muted"
                    }`}
                  >
                    {idx + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-white/80 truncate leading-snug">
                      {item.text || (
                        <span className="text-muted italic">Без текста</span>
                      )}
                    </p>
                    <div className="flex items-center gap-1 mt-0.5">
                      <Icon size={10} className="text-muted" />
                      <span className="text-[10px] text-muted">
                        {TYPE_LABELS[item.type]}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteQuestion(idx);
                    }}
                    className="opacity-0 group-hover:opacity-100 w-6 h-6 flex items-center justify-center text-muted hover:text-red-400 transition-all shrink-0"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              );
            })}
          </div>
          <div className="p-3 border-t border-border">
            <button
              onClick={addQuestion}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-dashed border-border text-muted hover:text-white hover:border-violet-500/50 text-sm transition-all"
            >
              <Plus size={15} />
              Добавить вопрос
            </button>
          </div>
        </div>

        {q && (
          <div className="flex-1 overflow-y-auto p-8">
            <div className="max-w-2xl mx-auto space-y-6">
              <div className="flex gap-2">
                {(["single", "multiple", "truefalse"] as QuestionType[]).map(
                  (t) => {
                    const Icon = TYPE_ICONS[t];
                    return (
                      <button
                        key={t}
                        onClick={() => {
                          if (t === "truefalse") {
                            updateQ({
                              type: t,
                              answers: [
                                makeAnswer("Правда", true),
                                makeAnswer("Ложь"),
                              ],
                            });
                          } else {
                            updateQ({ type: t });
                          }
                        }}
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border transition-all ${
                          q.type === t
                            ? "bg-violet-600/20 border-violet-500/50 text-violet-300"
                            : "border-border text-muted hover:text-white hover:border-white/20"
                        }`}
                      >
                        <Icon size={14} />
                        {TYPE_LABELS[t]}
                      </button>
                    );
                  },
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-muted mb-2 uppercase tracking-wider">
                  Текст вопроса
                </label>
                <textarea
                  value={q.text}
                  onChange={(e) => updateQ({ text: e.target.value })}
                  placeholder="Введите текст вопроса..."
                  rows={3}
                  className="w-full px-4 py-3 bg-surface border border-border rounded-xl text-white placeholder-muted/50 focus:outline-none focus:border-violet-500 transition-colors text-sm resize-none"
                />
              </div>

              <div className="border border-dashed border-border rounded-xl p-6 text-center hover:border-violet-500/40 transition-colors group cursor-pointer">
                <label className="block text-xs font-medium text-muted mb-2 uppercase tracking-wider">
                  Изображение вопроса (необязательно)
                </label>

                {/* Если картинка уже есть, показываем превью */}
                {q.image ? (
                  <div className="relative rounded-xl overflow-hidden border border-border group">
                    <img
                      src={q.image}
                      alt="Preview"
                      className="w-full h-48 object-cover"
                    />
                    <button
                      onClick={() => updateQ({ image: undefined })}
                      className="absolute top-2 right-2 w-8 h-8 bg-red-500/90 hover:bg-red-600 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ) : (
                  /* Иначе показываем зону загрузки */
                  <label className="border border-dashed border-border rounded-xl p-6 text-center hover:border-violet-500/40 transition-colors group cursor-pointer block">
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleImageUpload(e, q.id)}
                    />
                    <Upload
                      size={24}
                      className="text-muted mx-auto mb-2 group-hover:text-violet-400 transition-colors"
                    />
                    <p className="text-sm text-muted group-hover:text-white/70 transition-colors">
                      Нажмите, чтобы{" "}
                      <span className="text-violet-400">выбрать файл</span>
                    </p>
                    <p className="text-xs text-muted/60 mt-1">
                      PNG, JPG до 5 МБ
                    </p>
                  </label>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-muted mb-3 uppercase tracking-wider">
                  Варианты ответа
                </label>
                <div className="space-y-2.5">
                  {q.answers.map((answer) => (
                    <div key={answer.id} className="flex items-center gap-3">
                      <button
                        onClick={() => toggleCorrect(answer.id)}
                        className={`w-7 h-7 rounded-lg border-2 flex items-center justify-center shrink-0 transition-all ${
                          answer.correct
                            ? "bg-green-500 border-green-500 shadow-md shadow-green-500/30"
                            : "border-border hover:border-green-500/50"
                        }`}
                      >
                        {answer.correct && (
                          <Check size={14} className="text-white" />
                        )}
                      </button>
                      <input
                        type="text"
                        value={answer.text}
                        onChange={(e) =>
                          updateAnswer(answer.id, { text: e.target.value })
                        }
                        placeholder="Вариант ответа..."
                        className="flex-1 h-10 px-4 bg-surface border border-border rounded-xl text-white placeholder-muted/50 focus:outline-none focus:border-violet-500 transition-colors text-sm"
                      />
                      {q.type !== "truefalse" && (
                        <button
                          onClick={() =>
                            updateQ({
                              answers: q.answers.filter(
                                (a) => a.id !== answer.id,
                              ),
                            })
                          }
                          className="w-8 h-8 flex items-center justify-center text-muted hover:text-red-400 transition-colors shrink-0"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                {q.type !== "truefalse" && q.answers.length < 6 && (
                  <button
                    onClick={() =>
                      updateQ({ answers: [...q.answers, makeAnswer("")] })
                    }
                    className="mt-3 flex items-center gap-2 text-sm text-muted hover:text-violet-400 transition-colors"
                  >
                    <Plus size={14} />
                    Добавить вариант
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="bg-surface border border-border rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Clock size={14} className="text-violet-400" />
                    <label className="text-xs font-medium text-muted uppercase tracking-wider">
                      Время (сек)
                    </label>
                  </div>
                  <input
                    type="number"
                    value={q.timeLimit}
                    onChange={(e) =>
                      updateQ({ timeLimit: Number(e.target.value) })
                    }
                    min={5}
                    max={120}
                    className="w-full h-10 px-3 bg-bg border border-border rounded-lg text-white text-sm focus:outline-none focus:border-violet-500 transition-colors font-mono-code"
                  />
                </div>
                <div className="bg-surface border border-border rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Star size={14} className="text-yellow-400" />
                    <label className="text-xs font-medium text-muted uppercase tracking-wider">
                      Баллы
                    </label>
                  </div>
                  <input
                    type="number"
                    value={q.points}
                    onChange={(e) =>
                      updateQ({ points: Number(e.target.value) })
                    }
                    min={50}
                    max={1000}
                    step={50}
                    className="w-full h-10 px-3 bg-bg border border-border rounded-lg text-white text-sm focus:outline-none focus:border-violet-500 transition-colors font-mono-code"
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
