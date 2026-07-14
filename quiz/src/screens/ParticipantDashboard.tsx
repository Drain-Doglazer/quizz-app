import { useState } from 'react'
import { ArrowRight, Trophy, BarChart2, Star, ChevronRight } from 'lucide-react'
import Topbar from '../components/Topbar'
import type { UserProfile, Screen } from '../App'

const STATS = [
  { icon: BarChart2, label: 'Средний балл', value: '847', sub: 'очков за квиз', color: 'text-violet-400' },
  { icon: Trophy, label: 'Квизов пройдено', value: '23', sub: 'всего игр', color: 'text-yellow-400' },
  { icon: Star, label: 'Лучший результат', value: '1 240', sub: 'очков за игру', color: 'text-green-400' },
]

const HISTORY = [
  { title: 'Астрономия: Солнечная система', date: '12 янв 2024', score: 950, rank: 2, total: 18 },
  { title: 'История России XVIII–XIX века', date: '10 янв 2024', score: 780, rank: 5, total: 24 },
  { title: 'География мира', date: '8 янв 2024', score: 1100, rank: 1, total: 15 },
  { title: 'Математика для 7 класса', date: '5 янв 2024', score: 650, rank: 7, total: 21 },
  { title: 'Химия: Периодическая таблица', date: '3 янв 2024', score: 720, rank: 4, total: 19 },
]

interface Props {
  user: UserProfile
  onLogout: () => void
  navigate: (s: Screen) => void
}

export default function ParticipantDashboard({ user, onLogout, navigate }: Props) {
  const [roomCode, setRoomCode] = useState('')
  const [codeError, setCodeError] = useState(false)

  const handleJoin = () => {
    if (roomCode.trim().length < 4) { setCodeError(true); return }
    navigate('lobby-participant')
  }

  return (
    <div className="min-h-screen bg-bg">
      <Topbar user={user} onLogout={onLogout} navigate={navigate} />

      <main className="pt-16">
        <div className="max-w-5xl mx-auto px-8 py-10">

          {/* Join room hero */}
          <div className="relative bg-surface border border-border rounded-3xl p-10 mb-8 overflow-hidden">
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-violet-600 opacity-10 blur-[80px]" />
            </div>
            <div className="relative max-w-lg mx-auto text-center">
              <p className="text-violet-400 text-sm font-semibold uppercase tracking-widest mb-3">Присоединиться к игре</p>
              <h2 className="text-3xl font-bold text-white font-display mb-8">Введите код комнаты</h2>
              <div className="flex gap-3">
                <input
                  type="text"
                  value={roomCode}
                  onChange={e => { setRoomCode(e.target.value.toUpperCase()); setCodeError(false) }}
                  onKeyDown={e => e.key === 'Enter' && handleJoin()}
                  placeholder="XKCD-42"
                  maxLength={8}
                  className={`flex-1 h-14 px-5 bg-bg border rounded-2xl text-white font-mono-code text-xl text-center placeholder-muted/40 focus:outline-none focus:border-violet-500 transition-colors tracking-[0.2em] ${
                    codeError ? 'border-red-500' : 'border-border'
                  }`}
                />
                <button
                  onClick={handleJoin}
                  className="h-14 px-6 bg-violet-600 hover:bg-violet-700 text-white font-semibold rounded-2xl transition-all flex items-center gap-2 shadow-lg shadow-violet-600/20 shrink-0"
                >
                  Войти
                  <ArrowRight size={18} />
                </button>
              </div>
              {codeError && <p className="text-red-400 text-sm mt-3">Введите код из 4+ символов</p>}
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
            {STATS.map(({ icon: Icon, label, value, sub, color }) => (
              <div key={label} className="bg-surface border border-border rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-4">
                  <Icon size={18} className={color} />
                  <span className="text-sm text-muted">{label}</span>
                </div>
                <div className="text-4xl font-bold text-white font-display mb-1">{value}</div>
                <div className="text-xs text-muted">{sub}</div>
              </div>
            ))}
          </div>

          {/* History */}
          <div>
            <h2 className="text-xl font-bold text-white font-display mb-5">История квизов</h2>
            <div className="bg-surface border border-border rounded-2xl overflow-hidden">
              {HISTORY.map((item, i) => (
                <div
                  key={item.title}
                  className={`flex items-center gap-4 px-6 py-4 hover:bg-surface-2 transition-colors group ${
                    i !== HISTORY.length - 1 ? 'border-b border-border' : ''
                  }`}
                >
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold font-mono-code shrink-0 ${
                    item.rank === 1 ? 'bg-yellow-500/20 text-yellow-400' :
                    item.rank === 2 ? 'bg-gray-400/20 text-gray-300' :
                    item.rank === 3 ? 'bg-orange-500/20 text-orange-400' :
                    'bg-surface-2 text-muted'
                  }`}>
                    #{item.rank}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{item.title}</p>
                    <p className="text-xs text-muted mt-0.5">{item.date} · {item.total} участников</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-white font-mono-code">{item.score.toLocaleString()}</p>
                    <p className="text-xs text-muted">очков</p>
                  </div>
                  <ChevronRight size={16} className="text-muted group-hover:text-white/60 transition-colors shrink-0" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
