import { useState } from "react";
import { QuizProvider } from "./context/QuizContext"; // ← ДОБАВЛЕННЫЙ ИМПОРТ
import Auth from "./screens/Auth";
import HostView from "./screens/HostView";
import Leaderboard from "./screens/Leaderboard";
import Lobby from "./screens/Lobby";
import OrganizerDashboard from "./screens/OrganizerDashboard";
import ParticipantDashboard from "./screens/ParticipantDashboard";
import PlayerView from "./screens/PlayerView";
import Profile from "./screens/Profile";
import QuizBuilder from "./screens/QuizBuilder";

export type Screen =
  | "auth"
  | "org-dashboard"
  | "participant-dashboard"
  | "quiz-builder"
  | "lobby-host"
  | "lobby-participant"
  | "host-view"
  | "player-view"
  | "leaderboard"
  | "profile";

export interface UserProfile {
  name: string;
  email: string;
  role: "organizer" | "participant";
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("auth");
  const [user, setUser] = useState<UserProfile | null>(null);

  const navigate = (s: Screen) => setScreen(s);

  const handleLogin = (u: UserProfile) => {
    setUser(u);
    setScreen(
      u.role === "organizer" ? "org-dashboard" : "participant-dashboard",
    );
  };

  const handleLogout = () => {
    setUser(null);
    setScreen("auth");
  };

  // ← ВОТ ЗДЕСЬ ОБЁРТКА В QuizProvider
  return (
    <QuizProvider>
      {screen === "auth" || !user ? (
        <Auth onLogin={handleLogin} />
      ) : (
        <div className="min-h-screen bg-[#0B0B14] text-white font-sans">
          {(() => {
            switch (screen) {
              case "org-dashboard":
                return (
                  <OrganizerDashboard
                    user={user}
                    onLogout={handleLogout}
                    navigate={navigate}
                  />
                );
              case "participant-dashboard":
                return (
                  <ParticipantDashboard
                    user={user}
                    onLogout={handleLogout}
                    navigate={navigate}
                  />
                );
              case "quiz-builder":
                return (
                  <QuizBuilder
                    user={user}
                    onLogout={handleLogout}
                    navigate={navigate}
                  />
                );
              case "lobby-host":
                return <Lobby role="host" user={user} navigate={navigate} />;
              case "lobby-participant":
                return (
                  <Lobby role="participant" user={user} navigate={navigate} />
                );
              case "host-view":
                return <HostView user={user} navigate={navigate} />;
              case "player-view":
                return <PlayerView user={user} navigate={navigate} />;
              case "leaderboard":
                return <Leaderboard user={user} navigate={navigate} />;
              case "profile":
                return (
                  <Profile
                    user={user}
                    onLogout={handleLogout}
                    navigate={navigate}
                  />
                );
              default:
                return <Auth onLogin={handleLogin} />;
            }
          })()}
        </div>
      )}
    </QuizProvider>
  );
}
