import { useEffect, useMemo, useRef, useState } from 'react'
import { APP_LIST, type AppId } from '@/apps/meta'
import { useOS } from './store'

const TOP_RESERVE = 40
const DOCK_RESERVE = 92
const MARGIN = 12

export function Desktop() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 0,
    height: typeof window !== 'undefined' ? window.innerHeight : 0,
  })
  const [selectedId, setSelectedId] = useState<AppId | null>(null)
  const [dragging, setDragging] = useState<{ id: AppId; x: number; y: number } | null>(null)
  const justDraggedRef = useRef<AppId | null>(null)

  const iconPositions = useOS((s) => s.iconPositions)
  const setIconPosition = useOS((s) => s.setIconPosition)
  const openApp = useOS((s) => s.openApp)

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const ro = new ResizeObserver((entries) => {
      const r = entries[0].contentRect
      setSize({ width: r.width, height: r.height })
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Tamaño del icono según resolución
  const iconSize = useMemo(() => {
    const w = size.width
    if (w < 1024) return 48
    if (w < 1440) return 56
    if (w < 1920) return 64
    return 72
  }, [size.width])

  const cellW = iconSize + 32
  const cellH = iconSize + 36

  const usableH = size.height - TOP_RESERVE - DOCK_RESERVE - MARGIN
  const rowsPerCol = Math.max(1, Math.floor(usableH / cellH))

  const autoLayout = useMemo(() => {
    const map: Record<string, { x: number; y: number }> = {}
    APP_LIST.forEach((app, i) => {
      const col = Math.floor(i / rowsPerCol)
      const row = i % rowsPerCol
      map[app.id] = {
        x: MARGIN + col * cellW,
        y: TOP_RESERVE + row * cellH,
      }
    })
    return map
  }, [rowsPerCol, cellW, cellH])

  const clampPos = (p: { x: number; y: number }) => ({
    x: Math.max(MARGIN, Math.min(p.x, Math.max(MARGIN, size.width - cellW))),
    y: Math.max(
      TOP_RESERVE,
      Math.min(p.y, Math.max(TOP_RESERVE, size.height - DOCK_RESERVE - cellH)),
    ),
  })

  const getPos = (id: AppId) => {
    if (dragging?.id === id) return { x: dragging.x, y: dragging.y }
    const stored = iconPositions[id]
    const auto = autoLayout[id]
    return clampPos(stored ?? auto)
  }

  const startDrag = (e: React.PointerEvent, id: AppId) => {
    if (e.button !== 0) return
    e.stopPropagation()
    justDraggedRef.current = null

    const startX = e.clientX
    const startY = e.clientY
    const startPos = getPos(id)
    let moved = false
    let lastPos = startPos

    const onMove = (ev: PointerEvent) => {
      const dx = ev.clientX - startX
      const dy = ev.clientY - startY
      if (!moved && Math.hypot(dx, dy) > 4) moved = true
      if (!moved) return
      const snappedX = Math.round((startPos.x + dx - MARGIN) / cellW) * cellW + MARGIN
      const snappedY = Math.round((startPos.y + dy - TOP_RESERVE) / cellH) * cellH + TOP_RESERVE
      const clamped = clampPos({ x: snappedX, y: snappedY })
      lastPos = clamped
      setDragging({ id, x: clamped.x, y: clamped.y })
    }

    const onUp = () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      if (moved) {
        setIconPosition(id, lastPos)
        justDraggedRef.current = id
        setTimeout(() => {
          if (justDraggedRef.current === id) justDraggedRef.current = null
        }, 150)
      }
      setDragging(null)
    }

    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
  }

  return (
    <div
      ref={containerRef}
      onPointerDown={() => setSelectedId(null)}
      className="absolute inset-0"
    >
      {APP_LIST.map((app) => {
        const Icon = app.icon
        const pos = getPos(app.id)
        const isSelected = selectedId === app.id
        const isDragging = dragging?.id === app.id

        return (
          <button
            key={app.id}
            onPointerDown={(e) => startDrag(e, app.id)}
            onClick={(e) => {
              e.stopPropagation()
              if (justDraggedRef.current === app.id) return
              setSelectedId(app.id)
            }}
            onDoubleClick={(e) => {
              e.stopPropagation()
              openApp(app.id)
            }}
            style={{
              position: 'absolute',
              left: pos.x,
              top: pos.y,
              width: cellW - 8,
              height: cellH - 8,
              zIndex: isDragging ? 100 : 1,
            }}
            className={`group flex flex-col items-center gap-1.5 rounded-2xl p-1.5 outline-none transition ${
              isSelected ? 'bg-white/25 backdrop-blur-md' : 'hover:bg-white/15'
            } ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
          >
            <span
              style={{ width: iconSize, height: iconSize }}
              className={`flex items-center justify-center rounded-[18px] border border-white/60 bg-linear-to-br ${app.accent} shadow-[0_6px_16px_rgba(2,32,71,0.35),inset_0_1px_0_rgba(255,255,255,0.9),inset_0_-3px_6px_rgba(255,255,255,0.25)] transition duration-200 group-hover:-translate-y-0.5 group-hover:scale-105`}
            >
              <Icon
                className="text-white drop-shadow-[0_2px_4px_rgba(2,32,71,0.45)]"
                style={{
                  width: iconSize * 0.5,
                  height: iconSize * 0.5,
                }}
                strokeWidth={1.9}
              />
            </span>
            <span className="max-w-full truncate rounded-md px-1.5 py-0.5 text-[12px] font-semibold text-white drop-shadow-[0_1px_2px_rgba(2,32,71,0.65)]">
              {app.title}
            </span>
          </button>
        )
      })}
    </div>
  )
}