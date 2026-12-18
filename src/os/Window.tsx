import type { PointerEvent as ReactPointerEvent, ReactNode } from 'react'
import { useRef } from 'react'
import { Rnd } from 'react-rnd'
import { APP_META } from '@/apps/meta'
import { BACKGROUNDS } from '@/apps/backgrounds/presets'
import { useOS, type WindowState } from './store'

interface WindowProps {
  win: WindowState
  bounds: { width: number; height: number; topInset: number }
  children: ReactNode
}

/* ——— Iconos Kite ——— */

function KiteMinus({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path d="M5 12h14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  )
}

function KiteSquareRounded({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <rect x="5" y="5" width="14" height="14" rx="4" stroke="currentColor" strokeWidth="2.5" />
    </svg>
  )
}

function KiteDiamond({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <rect
        x="5"
        y="5"
        width="14"
        height="14"
        rx="1.5"
        transform="rotate(45 12 12)"
        stroke="currentColor"
        strokeWidth="2.5"
      />
    </svg>
  )
}

function KiteClose({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path
        d="M6 6l12 12M18 6L6 18"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

const ctrlBtn =
  'group/btn flex size-7 items-center justify-center rounded-full transition-colors duration-150'

const ctrlIcon =
  'size-4 text-white drop-shadow-[0_1px_2px_rgba(2,32,71,0.5)] transition-colors group-hover/btn:text-slate-700 group-hover/btn:drop-shadow-none group-active/btn:text-slate-900'

const SNAP_TOP_PX = 6

export function Window({ win, bounds, children }: WindowProps) {
  const focus = useOS((s) => s.focus)
  const minimize = useOS((s) => s.minimize)
  const close = useOS((s) => s.close)
  const toggleMaximize = useOS((s) => s.toggleMaximize)
  const updateRect = useOS((s) => s.updateRect)
  const unmaximizeAt = useOS((s) => s.unmaximizeAt)

  const animatedBg = useOS((s) => {
    const p = BACKGROUNDS.find((b) => b.id === s.activeBackgroundId)
    return p?.animated ?? false
  })

  const snapMaxRef = useRef(false)

  const meta = APP_META[win.id]
  const Icon = meta.icon
  const maximized = win.maximized

  const position = maximized
    ? { x: 0, y: bounds.topInset }
    : { x: win.x, y: win.y }
  const size = maximized
    ? { width: bounds.width, height: bounds.height - bounds.topInset }
    : { width: win.width, height: win.height }

  /* Arrastrar maximizada → restaurar */
  const handleTitlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!maximized) return
    if (e.button !== 0) return
    const target = e.target as HTMLElement
    if (target.closest('button')) return

    focus(win.id)

    const vw = bounds.width
    const vh = bounds.height
    const topInset = bounds.topInset
    const startClientX = e.clientX
    const startClientY = e.clientY

    let restored = false
    let restoredW = 0
    let restoredH = 0
    let startX = 0
    let startY = 0

    const onMove = (ev: PointerEvent) => {
      const dx = ev.clientX - startClientX
      const dy = ev.clientY - startClientY

      if (!restored) {
        if (Math.hypot(dx, dy) <= 4) return
        restored = true

        const prev = win.prev ?? {
          x: 0,
          y: 0,
          width: APP_META[win.id].size.width,
          height: APP_META[win.id].size.height,
        }

        restoredW = Math.min(prev.width, Math.max(320, vw - 24))
        restoredH = Math.min(prev.height, Math.max(220, vh - topInset - 24))

        const ratioX = startClientX / Math.max(1, vw)
        let rx = startClientX - ratioX * restoredW

        const titleOffset = Math.min(Math.max(startClientY - topInset, 0), 40)
        let ry = startClientY - titleOffset

        rx = Math.max(8, Math.min(rx, vw - restoredW - 8))
        ry = Math.max(topInset + 4, Math.min(ry, vh - restoredH - 8))

        unmaximizeAt(win.id, {
          x: rx,
          y: ry,
          width: restoredW,
          height: restoredH,
        })

        startX = rx
        startY = ry
      }

      const dx2 = ev.clientX - startClientX
      const dy2 = ev.clientY - startClientY
      let nx = startX + dx2
      let ny = startY + dy2

      nx = Math.max(0, Math.min(nx, vw - restoredW))
      ny = Math.max(topInset, Math.min(ny, vh - restoredH))

      updateRect(win.id, { x: nx, y: ny })
    }

    const onUp = () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }

    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
  }

  return (
    <Rnd
      position={position}
      size={size}
      dragHandleClassName="window-drag-handle"
      disableDragging={maximized}
      enableResizing={!maximized}
      minWidth={320}
      minHeight={220}
      /* Sin bounds: la ventana puede salirse de la pantalla */
      onDrag={(e) => {
        if (maximized) return
        const clientY =
          'touches' in e ? e.touches[0]?.clientY : (e as MouseEvent).clientY
        snapMaxRef.current =
          typeof clientY === 'number' && clientY <= SNAP_TOP_PX
      }}
      onDragStop={(_e, d) => {
        if (snapMaxRef.current && !maximized) {
          snapMaxRef.current = false
          toggleMaximize(win.id)
          return
        }
        snapMaxRef.current = false
        updateRect(win.id, { x: d.x, y: d.y })
      }}
      onResizeStop={(_e, _dir, ref, _delta, pos) =>
        updateRect(win.id, {
          width: ref.offsetWidth,
          height: ref.offsetHeight,
          x: pos.x,
          y: pos.y,
        })
      }
      style={{ zIndex: win.z }}
    >
      <div
        onPointerDown={() => focus(win.id)}
        className={`flex h-full w-full flex-col overflow-hidden ${
          animatedBg
            ? 'bg-white/40 backdrop-blur-md'
            : 'bg-white/30 backdrop-blur-2xl'
        } ${
          maximized
            ? 'rounded-none shadow-none'
            : 'rounded-[30px] border border-white/50 shadow-[0_16px_48px_-12px_rgba(2,32,71,0.55),0_4px_12px_rgba(2,32,71,0.18),inset_0_1px_0_rgba(255,255,255,0.85),inset_0_-1px_0_rgba(255,255,255,0.25)]'
        }`}
      >
        <div
          onPointerDown={handleTitlePointerDown}
          onMouseDown={(e) => {
            if (maximized) e.stopPropagation()
          }}
          onDoubleClick={() => toggleMaximize(win.id)}
          className="window-drag-handle flex h-10 shrink-0 cursor-grab select-none items-center gap-2 border-b border-white/40 bg-linear-to-b from-white/70 via-white/35 to-white/15 px-3 active:cursor-grabbing"
        >
          <div className="flex min-w-0 items-center gap-1.5">
            <Icon
              className="size-3.5 shrink-0 text-slate-700/70"
              strokeWidth={2.25}
            />
            <span className="truncate text-[13px] font-semibold tracking-wide text-slate-800/90 drop-shadow-[0_1px_0_rgba(255,255,255,0.6)]">
              {meta.title}
            </span>
          </div>

          <div
            className="ml-auto flex shrink-0 items-center gap-1.5"
            onPointerDown={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            onDoubleClick={(e) => e.stopPropagation()}
          >
            <button
              aria-label="Minimizar"
              onClick={() => minimize(win.id)}
              className={`${ctrlBtn} hover:bg-white/90 active:bg-slate-300/95`}
            >
              <KiteMinus className={ctrlIcon} />
            </button>

            <button
              aria-label={maximized ? 'Restaurar' : 'Maximizar'}
              onClick={() => toggleMaximize(win.id)}
              className={`${ctrlBtn} hover:bg-white/90 active:bg-slate-300/95`}
            >
              {maximized ? (
                <KiteDiamond className={ctrlIcon} />
              ) : (
                <KiteSquareRounded className={ctrlIcon} />
              )}
            </button>

            <button
              aria-label="Cerrar"
              onClick={() => close(win.id)}
              className={`${ctrlBtn} hover:bg-rose-200/90 active:bg-rose-400/95`}
            >
              <KiteClose className={ctrlIcon} />
            </button>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-auto p-5 text-slate-800">
          {children}
        </div>
      </div>
    </Rnd>
  )
}