import type { ReactNode } from 'react'
import { Rnd } from 'react-rnd'
import { Maximize2, Minimize2, Minus, X } from 'lucide-react'
import { APP_META } from '@/apps/meta'
import { useOS, type WindowState } from './store'

interface WindowProps {
  win: WindowState
  bounds: { width: number; height: number; topInset: number }
  children: ReactNode
}

const trafficBase =
  'flex size-3.5 items-center justify-center rounded-full border border-white/60 shadow-[inset_0_1px_0_rgba(255,255,255,0.8),0_1px_2px_rgba(0,0,0,0.25)] transition hover:brightness-110 active:brightness-90'

export function Window({ win, bounds, children }: WindowProps) {
  const focus = useOS((s) => s.focus)
  const minimize = useOS((s) => s.minimize)
  const close = useOS((s) => s.close)
  const toggleMaximize = useOS((s) => s.toggleMaximize)
  const updateRect = useOS((s) => s.updateRect)

  const meta = APP_META[win.id]
  const Icon = meta.icon
  const maximized = win.maximized

  const position = maximized
    ? { x: 0, y: bounds.topInset }
    : { x: win.x, y: win.y }
  const size = maximized
    ? { width: bounds.width, height: bounds.height - bounds.topInset }
    : { width: win.width, height: win.height }

  return (
    <Rnd
      position={position}
      size={size}
      bounds="parent"
      dragHandleClassName="window-drag-handle"
      disableDragging={maximized}
      enableResizing={!maximized}
      minWidth={320}
      minHeight={220}
      onDragStop={(_e, d) => updateRect(win.id, { x: d.x, y: d.y })}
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
        className={`flex h-full w-full flex-col overflow-hidden bg-white/30 backdrop-blur-2xl ${
          maximized
            ? 'rounded-none shadow-none'
            : 'rounded-[22px] border border-white/50 shadow-[0_16px_48px_-12px_rgba(2,32,71,0.55),0_4px_12px_rgba(2,32,71,0.18),inset_0_1px_0_rgba(255,255,255,0.85),inset_0_-1px_0_rgba(255,255,255,0.25)]'
        }`}
      >
        {/* Title bar */}
        <div
          onDoubleClick={() => !maximized && toggleMaximize(win.id)}
          className={`window-drag-handle flex h-10 shrink-0 select-none items-center gap-2 border-b border-white/40 bg-linear-to-b from-white/70 via-white/35 to-white/15 px-3 ${
            maximized ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
          }`}
        >
          {/* Izquierda: icono + título */}
          <div className="flex min-w-0 items-center gap-1.5">
            <Icon
              className="size-3.5 shrink-0 text-slate-700/70"
              strokeWidth={2.25}
            />
            <span className="truncate text-[13px] font-semibold tracking-wide text-slate-800/90 drop-shadow-[0_1px_0_rgba(255,255,255,0.6)]">
              {meta.title}
            </span>
          </div>

          {/* Derecha: controles */}
          <div
            className="group/traffic ml-auto flex shrink-0 items-center gap-1.5"
            onPointerDown={(e) => e.stopPropagation()}
            onDoubleClick={(e) => e.stopPropagation()}
          >
            <button
              aria-label="Minimizar"
              onClick={() => minimize(win.id)}
              className={`${trafficBase} bg-linear-to-b from-amber-200 to-amber-500`}
            >
              <Minus
                className="size-2.5 text-amber-950/70 opacity-0 transition group-hover/traffic:opacity-100"
                strokeWidth={3}
              />
            </button>
            <button
              aria-label={maximized ? 'Restaurar' : 'Maximizar'}
              onClick={() => toggleMaximize(win.id)}
              className={`${trafficBase} bg-linear-to-b from-emerald-300 to-emerald-600`}
            >
              {maximized ? (
                <Minimize2
                  className="size-2.5 text-emerald-950/70 opacity-0 transition group-hover/traffic:opacity-100"
                  strokeWidth={3}
                />
              ) : (
                <Maximize2
                  className="size-2.5 text-emerald-950/70 opacity-0 transition group-hover/traffic:opacity-100"
                  strokeWidth={3}
                />
              )}
            </button>
            <button
              aria-label="Cerrar"
              onClick={() => close(win.id)}
              className={`${trafficBase} bg-linear-to-b from-rose-300 to-rose-600`}
            >
              <X
                className="size-2.5 text-rose-950/70 opacity-0 transition group-hover/traffic:opacity-100"
                strokeWidth={3}
              />
            </button>
          </div>
        </div>

        {/* Contenido */}
        <div className="min-h-0 flex-1 overflow-auto p-4 text-slate-800">
          {children}
        </div>
      </div>
    </Rnd>
  )
}