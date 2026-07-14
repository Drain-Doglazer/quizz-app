import { ChevronDown, LogOut, User, Zap } from "lucide-react";
import { useState } from "react";
import type { Screen, UserProfile } from "../App";

interface TopbarProps {
  user: UserProfile;
  onLogout: () => void;
  navigate: (s: Screen) => void;
  title?: string;
}

export default function Topbar({
  user,
  onLogout,
  navigate,
  title,
}: TopbarProps) {
  const [open, setOpen] = useState(false);

  const homeScreen: Screen =
    user.role === "organizer" ? "org-dashboard" : "participant-dashboard";

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-16 bg-surface/80 backdrop-blur-xl border-b border-border flex items-center px-8 gap-4">
      <button
        onClick={() => navigate(homeScreen)}
        className="flex items-center gap-2 shrink-0"
      >
        <div className="w-8 h-8 rounded-lg bg-violet-600 flex items-center justify-center">
          <Zap size={16} className="text-white" fill="white" />
        </div>
        <span className="text-lg font-bold text-white font-display">
          QuizFlow
        </span>
      </button>

      {title && (
        <>
          <span className="text-border text-lg">/</span>
          <span className="text-sm text-white/60 truncate max-w-xs">
            {title}
          </span>
        </>
      )}

      <div className="ml-auto relative">
        <button
          onClick={() => setOpen(!open)}
          className="flex items-center gap-2.5 hover:bg-surface-2 rounded-xl px-3 py-2 transition-colors"
        >
          <div className="w-8 h-8 rounded-full bg-violet-600 flex items-center justify-center text-white text-sm font-semibold font-display shrink-0">
            {user.name[0].toUpperCase()}
          </div>
          <span className="text-sm text-white/90 font-medium hidden sm:block">
            {user.name}
          </span>
          <ChevronDown size={14} className="text-muted hidden sm:block" />
        </button>

        {open && (
          <>
            <div
              className="fixed inset-0 z-40"
              onClick={() => setOpen(false)}
            />
            <div className="absolute right-0 top-full mt-2 w-52 bg-surface-2 border border-border rounded-2xl overflow-hidden shadow-2xl z-50">
              <div className="px-4 py-3 border-b border-border">
                <p className="text-sm font-medium text-white">{user.name}</p>
                <p className="text-xs text-muted mt-0.5">{user.email}</p>
              </div>
              <button
                onClick={() => navigate("profile")}
                className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-white/80 hover:bg-surface-2 transition-colors"
              >
                <User size={16} />
                Профиль
              </button>
              <div className="h-px bg-border" />
              <button
                onClick={() => {
                  setOpen(false);
                  onLogout();
                }}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-400 hover:bg-border/40 transition-colors"
              >
                <LogOut size={15} />
                Выйти
              </button>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
