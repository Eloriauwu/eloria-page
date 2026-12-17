import { useEffect, useState } from 'react'
import { Bell, Mail, Monitor, Volume2, VolumeX } from 'lucide-react'
import { useOS } from './store'

export function TrayItems() {
  return (
    <>
      <TrayIcons />
      <span className="h-5 w-px bg-white/35" />
      <Clock />
      <span className="h-5 w-px bg-white/35" />
      <ShowDesktopButton />
    </>
  )
}

function TrayIcons() {
  const soundEnabled = useOS((s) => s.soundEnabled)
  const toggleSound = useOS((s) => s.toggleSound)
  const openApp = useOS((s) => s.openApp)

  return (
    <div className="flex items-center gap-1.5">
      <button
        onClick={toggleSound}
        aria-label={soundEnabled ? 'Silenciar' : 'Activar sonido'}
        className="flex size-6 items-center justify-center rounded-full text-white/85 transition hover:bg-white/30"
      >
        {soundEnabled ? (
          <Volume2 className="size-3.5" strokeWidth={2} />
        ) : (
          <VolumeX className="size-3.5" strokeWidth={2} />
        )}
      </button>
      <button
        onClick={() => openApp('guestbook')}
        aria-label="Buzón"
        className="flex size-6 items-center justify-center rounded-full text-white/85 transition hover:bg-white/30"
      >
        <Mail className="size-3.5" strokeWidth={2} />
      </button>
      <button
        aria-label="Notificaciones"
        className="relative flex size-6 items-center justify-center rounded-full text-white/85 transition hover:bg-white/30"
      >
        <Bell className="size-3.5" strokeWidth={2} />
        <span className="absolute -right-0.5 -top-0.5 size-2 rounded-full bg-rose-500 ring-1 ring-white/80" />
      </button>
    </div>
  )
}

function Clock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 10_000)
    return () => clearInterval(t)
  }, [])
  const hours = now.getHours()
  const minutes = now.getMinutes().toString().padStart(2, '0')
  const ampm = hours >= 12 ? 'P.M.' : 'A.M.'
  const hour12 = hours % 12 || 12
  const timeLabel = `${hour12}:${minutes} ${ampm}`
  const dateLabel = `${now.getDate().toString().padStart(2, '0')}/${(now.getMonth() + 1)
    .toString()
    .padStart(2, '0')}/${now.getFullYear().toString().slice(-2)}`

  return (
    <div className="flex flex-col items-center leading-tight tabular-nums">
      <span className="text-[13px] font-semibold text-white drop-shadow-[0_1px_2px_rgba(2,32,71,0.4)]">
        {timeLabel}
      </span>
      <span className="text-[10.5px] text-white/80 drop-shadow-[0_1px_2px_rgba(2,32,71,0.4)]">
        {dateLabel}
      </span>
    </div>
  )
}

function ShowDesktopButton() {
  const showDesktop = useOS((s) => s.showDesktop)
  const active = useOS((s) => s.showDesktopSnapshot !== null)

  return (
    <button
      onClick={showDesktop}
      aria-label="Mostrar escritorio"
      aria-pressed={active}
      className="relative flex size-6 items-center justify-center rounded-md text-white/85 transition hover:bg-white/30"
    >
      <Monitor className="size-3.5" strokeWidth={2} />
      {active && (
        <span className="absolute left-1 right-1 top-0.5 h-[2px] rounded-full bg-sky-400 shadow-[0_0_4px_rgba(14,165,233,0.8)]" />
      )}
    </button>
  )
}