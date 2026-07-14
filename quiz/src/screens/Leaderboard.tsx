import { useEffect, useRef } from 'react'
import { Crown, Trophy, Zap } from 'lucide-react'
import type { UserProfile, Screen } from '../App'

const PLAYERS = [
  { rank: 1, name: 'Алексей К.', score: 9850, emoji: '🦊' },
  { rank: 2, name: 'Мария С.', score: 8720, emoji: '🐼' },
  { rank: 3, name: 'Иван П.', score: 7650, emoji: '🦁' },
  { rank: 4, name: 'Анна В.', score: 6300, emoji: '🐸' },
  { rank: 5, name: 'Дмитрий Н.', score: 5900, emoji: '🦄' },
  { rank: 6, name: 'Елена М.', score: 5400, emoji: '🐯' },
  { rank: 7, name: 'Сергей Р.', score: 4800, emoji: '🐧' },
  { rank: 8, name: 'Ольга Т.', score: 4200, emoji: '🦋' },
  { rank: 9, name: 'Николай Б.', score: 3700, emoji: '🐙' },
  { rank: 10, name: 'Юлия Ф.', score: 3100, emoji: '🦕' },
]

const CONFETTI_COLORS = ['#7C3AED', '#A855F7', '#EF4444', '#3B82F6', '#EAB308', '#22C55E', '#F97316', '#EC4899']

interface Props {
  user: UserProfile
  navigate: (s: Screen) => void
}

export default function Leaderboard({ user, navigate }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    interface Particle {
      x: number; y: number
      vx: number; vy: number
      color: string
      w: number; h: number
      rotation: number
      rotationSpeed: number
    }

    const particles: Particle[] = Array.from({ length: 180 }, () => ({
      x: Math.random() * window.innerWidth,
      y: -20 - Math.random() * 300,
      vx: (Math.random() - 0.5) * 3,
      vy: 2 + Math.random() * 3.5,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      w: 6 + Math.random() * 8,
      h: 3 + Math.random() * 4,
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 14,
    }))

    let animId: number
    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      particles.forEach(p => {
        p.vy += 0.04
        p.x += p.vx
        p.y += p.vy
        p.rotation += p.rotationSpeed
        if (p.y > canvas.height + 20) {
          p.y = -20
          p.x = Math.random() * canvas.width
          p.vy = 2 + Math.random() * 3.5
        }
        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate((p.rotation * Math.PI) / 180)
        ctx.fillStyle = p.color
        ctx.globalAlpha = 0.85
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h)
        ctx.restore()
      })
      animId = requestAnimationFrame(tick)
    }
    tick()

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', resize)
    }
  }, [])

  const homeScreen: Screen = user.role === 'organizer' ? 'org-dashboard' : 'participant-dashboard'

  return (
    <div className="min-h-screen bg-bg overflow-y-auto relative">
      {/* Confetti canvas */}
      <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-0" />

      <div className="relative z-10 max-w-3xl mx-auto px-6 py-10">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="flex items-center justify-center gap-2 mb-3">
            <Zap size={24} className="text-violet-400" fill="#A855F7" />
          </div>
          <h1 className="text-4xl font-bold text-white font-display mb-2">Таблица лидеров</h1>
          <p className="text-muted">Финальные результаты игры</p>
        </div>

        {/* Podium — top 3 */}
        <div className="flex items-end justify-center gap-4 mb-12">
          {/* 2nd place */}
          <div className="flex flex-col items-center">
            <div className="text-4xl mb-2">{PLAYERS[1].emoji}</div>
            <div className="text-sm font-medium text-white/80 mb-1">{PLAYERS[1].name}</div>
            <div className="text-lg font-bold text-gray-300 font-mono-code mb-3">
              {PLAYERS[1].score.toLocaleString()}
            </div>
            <div className="w-28 bg-surface border border-border rounded-t-xl flex flex-col items-center justify-end pt-4 pb-3" style={{ height: '96px' }}>
              <span className="text-4xl font-bold text-gray-300 font-display">2</span>
            </div>
          </div>

          {/* 1st place */}
          <div className="flex flex-col items-center">
            <Crown size={28} className="text-yellow-400 mb-1" fill="#EAB308" />
            <div className="text-5xl mb-2">{PLAYERS[0].emoji}</div>
            <div className="text-sm font-medium text-white mb-1">{PLAYERS[0].name}</div>
            <div className="text-xl font-bold text-yellow-400 font-mono-code mb-3">
              {PLAYERS[0].score.toLocaleString()}
            </div>
            <div
              className="w-36 rounded-t-xl flex flex-col items-center justify-end pt-4 pb-3 relative overflow-hidden"
              style={{
                height: '128px',
                background: 'linear-gradient(180deg, #7C3AED33 0%, #14142A 100%)',
                border: '1px solid #7C3AED60',
              }}
            >
              <div className="absolute inset-0 rounded-t-xl bg-yellow-400 opacity-[0.03]" />
              <span className="text-5xl font-bold text-yellow-400 font-display">1</span>
            </div>
          </div>

          {/* 3rd place */}
          <div className="flex flex-col items-center">
            <div className="text-4xl mb-2">{PLAYERS[2].emoji}</div>
            <div className="text-sm font-medium text-white/80 mb-1">{PLAYERS[2].name}</div>
            <div className="text-lg font-bold text-orange-300 font-mono-code mb-3">
              {PLAYERS[2].score.toLocaleString()}
            </div>
            <div className="w-28 bg-surface border border-border rounded-t-xl flex flex-col items-center justify-end pt-4 pb-3" style={{ height: '76px' }}>
              <span className="text-3xl font-bold text-orange-300 font-display">3</span>
            </div>
          </div>
        </div>

        {/* Ranks 4–10 */}
        <div className="bg-surface border border-border rounded-2xl overflow-hidden mb-8">
          {PLAYERS.slice(3).map((player, i) => (
            <div
              key={player.rank}
              className={`flex items-center gap-4 px-5 py-3.5 hover:bg-surface-2 transition-colors ${
                i !== PLAYERS.length - 4 ? 'border-b border-border' : ''
              }`}
            >
              <span className="w-7 text-center text-sm font-bold font-mono-code text-muted">
                {player.rank}
              </span>
              <div className="w-9 h-9 rounded-xl bg-surface-2 flex items-center justify-center text-xl">
                {player.emoji}
              </div>
              <span className="flex-1 text-sm font-medium text-white">{player.name}</span>
              <span className="text-sm font-bold text-white/80 font-mono-code">
                {player.score.toLocaleString()}
              </span>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="flex gap-3 justify-center">
          {user.role === 'organizer' ? (
            <>
              <button
                onClick={() => navigate('lobby-host')}
                className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white font-semibold px-6 py-3 rounded-xl transition-all shadow-lg shadow-violet-600/20"
              >
                <Trophy size={16} />
                Новая игра
              </button>
              <button
                onClick={() => navigate('org-dashboard')}
                className="px-6 py-3 rounded-xl border border-border text-white/70 hover:text-white hover:bg-surface-2 text-sm font-medium transition-colors"
              >
                На главную
              </button>
            </>
          ) : (
            <button
              onClick={() => navigate(homeScreen)}
              className="px-8 py-3 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-semibold transition-all"
            >
              Вернуться в кабинет
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
