import type { PointerEvent as ReactPointerEvent } from 'react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { APP_LIST, APP_META, type AppId } from '@/apps/meta'
import { useOS } from './store'

const TOP_RESERVE = 40
const DOCK_RESERVE = 92
const MARGIN = 12

interface GhostState {
  id: AppId
  x: number
  y: number
}

export function Desktop() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 0,
    height: typeof window !== 'undefined' ? window.innerHeight : 0,
  })
  const [selectedId, setSelectedId] = useState<AppId | null>(null)
  const [ghost, setGhost] = useState<GhostState | null>(null)
  const ghostRef = useRef<GhostState | null>(null)
  const justDraggedRef = useRef<AppId | null>(null)

  const iconPositions = useOS((s) => s.iconPositions)
  const setIconPosition = useOS((s) => s.setIconPosition)
  const openApp = useOS((s) => s.openApp)
  const pinToDock = useOS((s) => s.pinToDock)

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

  useEffect(() => {
    const onDocDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null
      if (target?.closest('[data-desktop-icon]')) return
      setSelectedId(null)
    }
    document.addEventListener('pointerdown', onDocDown)
    return () => document.removeEventListener('pointerdown', onDocDown)
  }, [])

  const iconSize = useMemo(() => {
    const w = size.width
    if (w < 1024) return 48
    if (w < 1440) return 56
    if (w < 1920) return 64
    return 72
  }, [size.width])

  const cellW = iconSize + 44
  const cellH = iconSize + 58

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

  const positions = useMemo(() => {
    const occupied = new Set<string>()
    const map: Record<string, { x: number; y: number }> = {}

    const toGrid = (pos: { x: number; y: number }) => {
      const x = MARGIN + Math.round((pos.x - MARGIN) / cellW) * cellW
      const y = TOP_RESERVE + Math.round((pos.y - TOP_RESERVE) / cellH) * cellH
      return clampPos({ x, y })
    }

    const keyFromPos = (pos: { x: number; y: number }) => {
      const col = Math.round((pos.x - MARGIN) / cellW)
      const row = Math.round((pos.y - TOP_RESERVE) / cellH)
      return `${col},${row}`
    }

    const isCellFree = (col: number, row: number) => {
      if (col < 0 || row < 0) return false
      const x = MARGIN + col * cellW
      const y = TOP_RESERVE + row * cellH
      if (x + cellW > size.width) return false
      if (y + cellH > size.height - DOCK_RESERVE) return false
      return !occupied.has(`${col},${row}`)
    }

    const findNearestFree = (pref: { x: number; y: number }) => {
      const startCol = Math.round((pref.x - MARGIN) / cellW)
      const startRow = Math.round((pref.y - TOP_RESERVE) / cellH)
      for (let radius = 0; radius < 100; radius++) {
        for (let dc = -radius; dc <= radius; dc++) {
          for (let dr = -radius; dr <= radius; dr++) {
            if (Math.max(Math.abs(dc), Math.abs(dr)) !== radius) continue
            const col = startCol + dc
            const row = startRow + dr
            if (!isCellFree(col, row)) continue
            return clampPos({
              x: MARGIN + col * cellW,
              y: TOP_RESERVE + row * cellH,
            })
          }
        }
      }
      return clampPos(pref)
    }

    for (const app of APP_LIST) {
      const stored = iconPositions[app.id]
      const preferred = toGrid(stored ?? autoLayout[app.id])
      let finalPos = preferred
      let key = keyFromPos(finalPos)
      if (occupied.has(key)) {
        finalPos = findNearestFree(preferred)
        key = keyFromPos(finalPos)
      }
      occupied.add(key)
      map[app.id] = finalPos
    }

    return map
  }, [iconPositions, autoLayout, size.width, size.height, cellW, cellH])

  const startDrag = (e: ReactPointerEvent, id: AppId) => {
    if (e.button !== 0) return
    e.stopPropagation()
    justDraggedRef.current = null

    const startPos = positions[id]
    const rect = containerRef.current?.getBoundingClientRect()
    const containerLeft = rect?.left ?? 0
    const containerTop = rect?.top ?? 0

    const startClientX = e.clientX
    const startClientY = e.clientY
    const offsetX = e.clientX - containerLeft - startPos.x
    const offsetY = e.clientY - containerTop - startPos.y

    const occupied = new Set<string>()
    for (const [otherId, p] of Object.entries(positions)) {
      if (otherId === id) continue
      const col = Math.round((p.x - MARGIN) / cellW)
      const row = Math.round((p.y - TOP_RESERVE) / cellH)
      occupied.add(`${col},${row}`)
    }

    let moved = false
    let lastPos = startPos

    const onMove = (ev: PointerEvent) => {
      const dx = ev.clientX - startClientX
      const dy = ev.clientY - startClientY
      if (!moved && Math.hypot(dx, dy) <= 4) return
      if (!moved) moved = true

      let gx = ev.clientX - containerLeft - offsetX
      let gy = ev.clientY - containerTop - offsetY

      gx = Math.max(0, Math.min(gx, Math.max(0, size.width - cellW)))
      gy = Math.max(0, Math.min(gy, Math.max(0, size.height - cellH)))

      lastPos = { x: gx, y: gy }
      const g: GhostState = { id, x: gx, y: gy }
      ghostRef.current = g
      setGhost(g)
    }

    const onUp = (ev: PointerEvent) => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)

      if (moved) {
        const dockEl = document.querySelector('[data-dock-zone="left"]')
        const dockRect = dockEl?.getBoundingClientRect()
        const onDock =
          dockRect &&
          ev.clientX >= dockRect.left - 10 &&
          ev.clientX <= dockRect.right + 10 &&
          ev.clientY >= dockRect.top - 10 &&
          ev.clientY <= dockRect.bottom + 10

        if (onDock) {
          pinToDock(id)
        } else {
          const g = ghostRef.current ?? { id, x: lastPos.x, y: lastPos.y }
          const snapX = MARGIN + Math.round((g.x - MARGIN) / cellW) * cellW
          const snapY =
            TOP_RESERVE + Math.round((g.y - TOP_RESERVE) / cellH) * cellH
          let target = clampPos({ x: snapX, y: snapY })
          const col = Math.round((target.x - MARGIN) / cellW)
          const row = Math.round((target.y - TOP_RESERVE) / cellH)

          if (occupied.has(`${col},${row}`)) {
            let found = false
            for (let radius = 1; radius < 100 && !found; radius++) {
              for (let dc = -radius; dc <= radius && !found; dc++) {
                for (let dr = -radius; dr <= radius && !found; dr++) {
                  if (Math.max(Math.abs(dc), Math.abs(dr)) !== radius) continue
                  const c = col + dc
                  const r = row + dr
                  if (c < 0 || r < 0) continue
                  const x = MARGIN + c * cellW
                  const y = TOP_RESERVE + r * cellH
                  if (x + cellW > size.width) continue
                  if (y + cellH > size.height - DOCK_RESERVE) continue
                  if (occupied.has(`${c},${r}`)) continue
                  target = clampPos({ x, y })
                  found = true
                }
              }
            }
          }

          setIconPosition(id, target)
        }

        justDraggedRef.current = id
        setTimeout(() => {
          if (justDraggedRef.current === id) justDraggedRef.current = null
        }, 150)
      }

      ghostRef.current = null
      setGhost(null)
    }

    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
  }

  const ghostMeta = ghost ? APP_META[ghost.id] : null

  return (
    <div ref={containerRef} className="absolute inset-0">
      {APP_LIST.map((app) => {
        const Icon = app.icon
        const pos = positions[app.id]
        const isSelected = selectedId === app.id
        const isGhostOrigin = ghost?.id === app.id

        return (
          <button
            key={app.id}
            data-desktop-icon=""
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
              zIndex: 1,
            }}
            className={`group flex flex-col items-center gap-1.5 rounded-[26px] p-1.5 outline-none transition duration-150 ${
              isSelected
                ? 'bg-white/25 ring-1 ring-white/50 backdrop-blur-sm shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]'
                : 'hover:bg-white/10'
            } ${isGhostOrigin ? 'pointer-events-none opacity-35' : ''}`}
          >
            <span
              style={{ width: iconSize, height: iconSize }}
              className={`flex items-center justify-center overflow-hidden rounded-[30px] border border-white/60 bg-linear-to-br ${app.accent} shadow-[0_6px_16px_rgba(2,32,71,0.35),inset_0_1px_0_rgba(255,255,255,0.9),inset_0_-3px_6px_rgba(255,255,255,0.25)] transition duration-200 group-hover:-translate-y-0.5 group-hover:scale-105`}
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
            <span className="line-clamp-2 max-w-full text-balance break-words px-1 text-center text-[12px] font-semibold leading-tight text-white [text-shadow:0_1px_2px_rgba(2,32,71,0.65)]">
              {app.title}
            </span>
          </button>
        )
      })}

      {ghost &&
        ghostMeta &&
        (() => {
          const GhostIcon = ghostMeta.icon
          return (
            <div
              style={{
                position: 'absolute',
                left: ghost.x,
                top: ghost.y,
                width: cellW - 8,
                height: cellH - 8,
                zIndex: 200,
              }}
              className="pointer-events-none flex scale-[1.03] flex-col items-center gap-1.5 p-1.5 opacity-70"
            >
              <span
                style={{ width: iconSize, height: iconSize }}
                className={`flex items-center justify-center overflow-hidden rounded-[30px] border border-white/70 bg-linear-to-br ${ghostMeta.accent} shadow-[0_10px_24px_rgba(2,32,71,0.4),inset_0_1px_0_rgba(255,255,255,0.95),inset_0_-3px_6px_rgba(255,255,255,0.3)]`}
              >
                <GhostIcon
                  className="text-white drop-shadow-[0_2px_4px_rgba(2,32,71,0.45)]"
                  style={{
                    width: iconSize * 0.5,
                    height: iconSize * 0.5,
                  }}
                  strokeWidth={1.9}
                />
              </span>
              <span className="line-clamp-2 max-w-full text-balance break-words px-1 text-center text-[12px] font-semibold leading-tight text-white [text-shadow:0_1px_2px_rgba(2,32,71,0.65)]">
                {ghostMeta.title}
              </span>
            </div>
          )
        })()}
    </div>
  )
}