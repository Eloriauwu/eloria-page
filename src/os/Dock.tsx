import { useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Minus, Search, Sparkles } from 'lucide-react'
import { APP_LIST, APP_META, PINNED_APPS, type AppId } from '@/apps/meta'
import { useOS } from './store'
import { TrayItems } from './Tray'
import { useCompactLayout } from './useCompactLayout'

const islandBase =
  'pointer-events-auto flex h-12 items-center gap-2 rounded-full border border-white/65 bg-white/15 px-3.5 shadow-[0_10px_28px_rgba(4,34,58,0.22),inset_0_1px_0_rgba(255,255,255,0.85)] backdrop-blur-[14px] saturate-150'

export function DockLayer() {
  const leftRef = useRef<HTMLDivElement>(null)
  const rightRef = useRef<HTMLDivElement>(null)
  const compact = useCompactLayout()

  const windows = useOS((s) => s.windows)
  const activeId = useOS((s) => s.activeId)

  const activeMaximized = useMemo(() => {
    const a = windows.find((w) => w.id === activeId)
    return !!a && a.maximized && !a.minimized
  }, [windows, activeId])

  // Medir rects de islas (offsetWidth ignora transforms)
  const [leftWidth, setLeftWidth] = useState(0)
  const [rightWidth, setRightWidth] = useState(0)
  useEffect(() => {
    const measure = () => {
      setLeftWidth(leftRef.current?.offsetWidth ?? 0)
      setRightWidth(rightRef.current?.offsetWidth ?? 0)
    }
    measure()
    window.addEventListener('resize', measure)
    const ro = new ResizeObserver(measure)
    if (leftRef.current) ro.observe(leftRef.current)
    if (rightRef.current) ro.observe(rightRef.current)
    return () => {
      window.removeEventListener('resize', measure)
      ro.disconnect()
    }
  }, [compact, windows.length])

  // Overlap de ventanas visibles no maximizadas
  const leftOverlapped = useMemo(() => {
    const vw = window.innerWidth
    const vh = window.innerHeight
    const rect = { left: 12, top: vh - 60, right: 12 + leftWidth, bottom: vh - 12 }
    return windows.some((w) => {
      if (w.minimized || w.maximized) return false
      return (
        w.x < rect.right &&
        w.x + w.width > rect.left &&
        w.y < rect.bottom &&
        w.y + w.height > rect.top
      )
    })
  }, [windows, leftWidth])

  const rightOverlapped = useMemo(() => {
    if (compact) return true
    const vw = window.innerWidth
    const vh = window.innerHeight
    const rect = { left: vw - 12 - rightWidth, top: vh - 60, right: vw - 12, bottom: vh - 12 }
    return windows.some((w) => {
      if (w.minimized || w.maximized) return false
      return (
        w.x < rect.right &&
        w.x + w.width > rect.left &&
        w.y < rect.bottom &&
        w.y + w.height > rect.top
      )
    })
  }, [windows, rightWidth, compact])

  const leftHidden = activeMaximized || leftOverlapped
  const rightHidden = activeMaximized || rightOverlapped

  const [hotLeft, setHotLeft] = useState(false)
  const [hotRight, setHotRight] = useState(false)

  // Hot-zones por pointermove global
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const x = e.clientX
      const y = e.clientY
      const vh = window.innerHeight
      const vw = window.innerWidth
      const lw = leftRef.current?.offsetWidth ?? 0
      const rw = rightRef.current?.offsetWidth ?? 0

      if (leftHidden && lw > 0) {
        const inHot = y >= vh - 10 && x >= 12 && x <= 12 + lw
        setHotLeft((prev) => {
          if (inHot) return true
          if (prev) {
            const onIsland = y >= vh - 60 && x >= 12 && x <= 12 + lw
            return onIsland
          }
          return false
        })
      } else if (!leftHidden) {
        setHotLeft(false)
      }

      if (rightHidden && !compact && rw > 0) {
        const inHot = y >= vh - 10 && x >= vw - 12 - rw && x <= vw - 12
        setHotRight((prev) => {
          if (inHot) return true
          if (prev) {
            const onIsland = y >= vh - 60 && x >= vw - 12 - rw && x <= vw - 12
            return onIsland
          }
          return false
        })
      } else if (!rightHidden) {
        setHotRight(false)
      }
    }
    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [leftHidden, rightHidden, compact])

  const leftVisible = !leftHidden || hotLeft
  const rightVisible = !rightHidden || hotRight

  return (
    <div className="pointer-events-none fixed inset-x-3 bottom-3 z-50 flex items-end justify-between gap-4">
      <motion.div
        animate={{ y: leftVisible ? 0 : 64, opacity: leftVisible ? 1 : 0 }}
        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
      >
        <LeftAppIsland refEl={leftRef} interactive={leftVisible} />
      </motion.div>

      {!compact && (
        <motion.div
          animate={{ y: rightVisible ? 0 : 64, opacity: rightVisible ? 1 : 0 }}
          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
        >
          <div
            ref={rightRef}
            className={`${islandBase} ${rightVisible ? '' : 'pointer-events-none'}`}
          >
            <TrayItems />
          </div>
        </motion.div>
      )}
    </div>
  )
}

// —————————————————————————————————————————————
// Isla izquierda: orbe + pinned + running apps
// —————————————————————————————————————————————

function LeftAppIsland({
  refEl,
  interactive,
}: {
  refEl: React.RefObject<HTMLDivElement | null>
  interactive: boolean
}) {
  const [launcherOpen, setLauncherOpen] = useState(false)
  const windows = useOS((s) => s.windows)
  const activeId = useOS((s) => s.activeId)
  const dockClick = useOS((s) => s.dockClick)
  const openApp = useOS((s) => s.openApp)

  const running = windows
    .map((w) => w.id)
    .filter((id) => !PINNED_APPS.includes(id))
  const apps = [...PINNED_APPS, ...running]

  return (
    <div
      ref={refEl}
      className={`${islandBase} relative ${interactive ? '' : 'pointer-events-none'}`}
    >
      <button
        onClick={() => setLauncherOpen((v) => !v)}
        aria-label="Menú de aplicaciones"
        className="relative flex size-8 items-center justify-center rounded-full border border-white/70 bg-white/85 shadow-[0_2px_8px_rgba(2,32,71,0.25),inset_0_1px_0_rgba(255,255,255,1)] transition hover:scale-105 active:scale-95"
      >
        <Sparkles className="size-4 text-sky-600" strokeWidth={2.2} />
      </button>

      <span className="h-5 w-px bg-white/35" />

      {apps.map((id) => {
        const meta = APP_META[id]
        const Icon = meta.icon
        const win = windows.find((w) => w.id === id)
        const isOpen = !!win
        const isActive = activeId === id && !!win && !win.minimized

        return (
          <button
            key={id}
            onClick={() => dockClick(id)}
            aria-label={meta.title}
            className="group relative flex flex-col items-center"
          >
            <span className="pointer-events-none absolute -top-9 whitespace-nowrap rounded-lg border border-white/40 bg-slate-900/70 px-2 py-0.5 text-[11px] font-medium text-white opacity-0 backdrop-blur-md transition group-hover:opacity-100">
              {meta.title}
            </span>
            <span
              className={`flex size-8 items-center justify-center rounded-[10px] border border-white/60 bg-linear-to-br ${meta.accent} shadow-[0_3px_8px_rgba(2,32,71,0.3),inset_0_1px_0_rgba(255,255,255,0.9),inset_0_-2px_4px_rgba(255,255,255,0.25)] transition duration-200 group-hover:-translate-y-1 group-hover:scale-110 ${
                isActive ? 'ring-2 ring-white/70' : ''
              }`}
            >
              <Icon
                className="size-4 text-white drop-shadow-[0_2px_3px_rgba(2,32,71,0.45)]"
                strokeWidth={1.9}
              />
            </span>
            <span
              className={`mt-0.5 h-1 rounded-full bg-white shadow-[0_0_6px_#fff] transition-all ${
                isOpen
                  ? isActive
                    ? 'w-3 opacity-100'
                    : 'w-1 opacity-100'
                  : 'w-0 opacity-0'
              }`}
            />
          </button>
        )
      })}

      {launcherOpen && (
        <LauncherPopover
          onClose={() => setLauncherOpen(false)}
          onOpenApp={(id) => {
            openApp(id)
            setLauncherOpen(false)
          }}
        />
      )}
    </div>
  )
}

// —————————————————————————————————————————————
// Popover del orbe: buscador + lista rápida
// —————————————————————————————————————————————

function LauncherPopover({
  onClose,
  onOpenApp,
}: {
  onClose: () => void
  onOpenApp: (id: AppId) => void
}) {
  const [query, setQuery] = useState('')
  const [activeIdx, setActiveIdx] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const filtered = useMemo(
    () =>
      APP_LIST.filter((a) =>
        a.title.toLowerCase().includes(query.toLowerCase().trim()),
      ),
    [query],
  )

  useEffect(() => {
    setActiveIdx(0)
  }, [query])

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIdx((i) => Math.min(i + 1, filtered.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIdx((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      const app = filtered[activeIdx]
      if (app) onOpenApp(app.id)
    } else if (e.key === 'Escape') {
      e.preventDefault()
      onClose()
    }
  }

  return (
    <div
      onKeyDown={onKeyDown}
      className="absolute bottom-full left-0 mb-3 w-72 rounded-2xl border border-white/60 bg-white/30 p-2 shadow-[0_16px_48px_-12px_rgba(2,32,71,0.55),inset_0_1px_0_rgba(255,255,255,0.85)] backdrop-blur-2xl"
    >
      <div className="relative mb-2">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-slate-500" />
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar apps…"
          className="w-full rounded-xl border border-white/50 bg-white/55 py-1.5 pl-8 pr-3 text-sm text-slate-800 outline-none placeholder:text-slate-500 focus:border-white/80 focus:bg-white/75"
        />
      </div>
      <div className="max-h-64 overflow-y-auto">
        {filtered.length === 0 && (
          <p className="py-4 text-center text-xs text-slate-600">Sin resultados</p>
        )}
        {filtered.map((app, i) => {
          const Icon = app.icon
          const isActive = i === activeIdx
          return (
            <button
              key={app.id}
              onClick={() => onOpenApp(app.id)}
              onMouseEnter={() => setActiveIdx(i)}
              className={`flex w-full items-center gap-2.5 rounded-xl px-2 py-1.5 text-left transition ${
                isActive ? 'bg-white/60' : 'hover:bg-white/40'
              }`}
            >
              <span
                className={`flex size-7 items-center justify-center rounded-lg border border-white/60 bg-linear-to-br ${app.accent} shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_2px_4px_rgba(2,32,71,0.2)]`}
              >
                <Icon
                  className="size-3.5 text-white drop-shadow-[0_1px_2px_rgba(2,32,71,0.5)]"
                  strokeWidth={2}
                />
              </span>
              <span className="text-sm font-medium text-slate-800">
                {app.title}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}