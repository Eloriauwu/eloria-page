import { useEffect, useState } from 'react'
import { Sparkles } from 'lucide-react'
import { APP_META } from '@/apps/meta'
import { useOS } from './store'

function useClock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 10_000)
    return () => clearInterval(t)
  }, [])
  return now
}

export function TopBar() {
  const activeId = useOS((s) => s.activeId)
  const now = useClock()
  const activeTitle = activeId ? APP_META[activeId].title : 'Escritorio'

  const dateLabel = new Intl.DateTimeFormat('es-MX', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(now)
  const timeLabel = new Intl.DateTimeFormat('es-MX', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(now)

  return (
    <header className="relative z-30 flex h-8 shrink-0 items-center justify-between border-b border-white/25 bg-white/15 px-4 text-[13px] font-medium text-white backdrop-blur-xl">
      <div className="flex items-center gap-3">
        <span className="flex items-center gap-1.5 font-semibold drop-shadow-[0_1px_2px_rgba(2,32,71,0.4)]">
          <Sparkles className="size-3.5" />
          EloriaOS
        </span>
        <span className="text-white/50">|</span>
        <span className="text-white/85 drop-shadow-[0_1px_2px_rgba(2,32,71,0.4)]">
          {activeTitle}
        </span>
      </div>
      <div className="flex items-center gap-2 text-white/90 drop-shadow-[0_1px_2px_rgba(2,32,71,0.4)]">
        <span className="hidden capitalize sm:inline">{dateLabel}</span>
        <span className="hidden text-white/50 sm:inline">·</span>
        <span>{timeLabel}</span>
      </div>
    </header>
  )
}