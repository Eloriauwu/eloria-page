import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, useDragControls } from 'framer-motion'
import { RotateCcw, X } from 'lucide-react'
import { AppToolbar } from '@/components/AppToolbar'
import { BackgroundScene } from '@/apps/backgrounds/BackgroundScene'
import {
  BACKGROUNDS,
  KEY_LABELS,
  type BackgroundColorKey,
  type BackgroundColors,
  type BackgroundPreset,
} from '@/apps/backgrounds/presets'
import { hexToHsl, hslToHex, isValidHex } from '@/lib/color'
import { useOS } from '@/os/store'

type View = { type: 'grid' } | { type: 'customize'; presetId: string }

const PANEL_W = 300
const PANEL_H_EST = 300
const PANEL_GAP = 12

export function BackgroundsApp() {
  const activeBgId = useOS((s) => s.activeBackgroundId)
  const setBackground = useOS((s) => s.setBackground)
  const overridesAll = useOS((s) => s.backgroundOverrides)
  const setBackgroundColor = useOS((s) => s.setBackgroundColor)
  const resetBackgroundColors = useOS((s) => s.resetBackgroundColors)
  const bubblesByBackground = useOS((s) => s.bubblesByBackground)
  const setBubbles = useOS((s) => s.setBubbles)

  const activeId = useOS((s) => s.activeId)
  const windows = useOS((s) => s.windows)
  const myWin = windows.find((w) => w.id === 'backgrounds')

  const [history, setHistory] = useState<View[]>([{ type: 'grid' }])
  const [historyIndex, setHistoryIndex] = useState(0)
  const [search, setSearch] = useState('')
  const [pickerKey, setPickerKey] = useState<BackgroundColorKey | null>(null)
  const [pickerAnchor, setPickerAnchor] = useState<{
    cx: number
    cy: number
  } | null>(null)

  useEffect(() => {
    if (pickerKey === null) return
    if (activeId !== 'backgrounds') {
      setPickerKey(null)
      return
    }
    if (!myWin || myWin.minimized) {
      setPickerKey(null)
    }
  }, [activeId, myWin, pickerKey])

  const current = history[historyIndex]
  const canGoBack = historyIndex > 0
  const canGoForward = historyIndex < history.length - 1
  const isGrid = current.type === 'grid'

  const navigate = (view: View) => {
    setHistory((h) => [...h.slice(0, historyIndex + 1), view])
    setHistoryIndex((i) => i + 1)
    setSearch('')
    setPickerKey(null)
    setPickerAnchor(null)
  }
  const goBack = () => {
    if (!canGoBack) return
    setHistoryIndex((i) => i - 1)
    setSearch('')
    setPickerKey(null)
    setPickerAnchor(null)
  }
  const goForward = () => {
    if (!canGoForward) return
    setHistoryIndex((i) => i + 1)
    setSearch('')
    setPickerKey(null)
    setPickerAnchor(null)
  }

  const q = search.trim().toLowerCase()
  const filtered = useMemo(
    () =>
      q
        ? BACKGROUNDS.filter((p) => p.name.toLowerCase().includes(q))
        : BACKGROUNDS,
    [q],
  )

  const selectedPreset =
    current.type === 'customize'
      ? BACKGROUNDS.find((p) => p.id === current.presetId) ?? null
      : null
  const selectedOverrides = selectedPreset
    ? overridesAll[selectedPreset.id]
    : undefined
  const editableKeys = selectedPreset?.editable ?? []

  const bubblesEnabled = selectedPreset
    ? bubblesByBackground[selectedPreset.id] ?? true
    : true

  const pickerValue: string | null =
    pickerKey && selectedPreset
      ? selectedOverrides?.[pickerKey] ??
      selectedPreset.colors?.[pickerKey] ??
      '#000000'
      : null

  const pickerPos = useMemo(() => {
    if (!pickerKey || !myWin || !pickerAnchor) return null
    const vw = window.innerWidth
    const vh = window.innerHeight
    let left: number
    if (myWin.maximized) {
      left = vw - PANEL_W - 24
    } else {
      const rightX = myWin.x + myWin.width + PANEL_GAP
      const leftX = myWin.x - PANEL_W - PANEL_GAP
      if (rightX + PANEL_W <= vw - 12) left = rightX
      else if (leftX >= 12) left = leftX
      else left = Math.max(12, Math.min(vw - PANEL_W - 12, rightX))
    }
    const top = Math.max(
      12,
      Math.min(vh - PANEL_H_EST - 12, pickerAnchor.cy - 60),
    )
    return { left, top }
  }, [pickerKey, myWin, pickerAnchor])

  return (
    <div className="flex h-full flex-col gap-3">
      <AppToolbar
        canGoBack={canGoBack}
        canGoForward={canGoForward}
        onBack={goBack}
        onForward={goForward}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Buscar fondo…"
        showSearch={isGrid}
        title={selectedPreset?.name}
      />

      <div className="relative min-h-0 flex-1 overflow-auto pr-1">
        {isGrid ? (
          filtered.length === 0 ? (
            <NoResults label="Ningún fondo coincide" />
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {filtered.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    setBackground(preset.id)
                    navigate({ type: 'customize', presetId: preset.id })
                  }}
                  className="group flex flex-col items-center gap-2 rounded-[26px] p-2 transition duration-200 hover:bg-white/20 active:scale-[0.98]"
                >
                  <div className="relative w-full">
                    <BackgroundPreview
                      preset={preset}
                      overrides={overridesAll[preset.id]}
                    />
                    {activeBgId === preset.id && (
                      <span className="absolute right-1.5 top-1.5 rounded-full bg-sky-500 px-2 py-0.5 text-[10px] font-semibold text-white shadow-[0_1px_3px_rgba(0,0,0,0.35)]">
                        Activo
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-semibold text-slate-900">
                    {preset.name}
                  </p>
                </button>
              ))}
            </div>
          )
        ) : selectedPreset ? (
          <div className="flex flex-col gap-3">
            <div className="overflow-hidden rounded-[22px] border border-white/60 shadow-[0_8px_20px_-6px_rgba(2,32,71,0.35),inset_0_1px_0_rgba(255,255,255,0.85)]">
              <BackgroundPreview
                preset={selectedPreset}
                overrides={selectedOverrides}
                big
              />
            </div>

            {editableKeys.length > 0 ? (
              <>
                <div className="flex flex-col gap-1.5">
                  {editableKeys.map((key) => {
                    const color =
                      selectedOverrides?.[key] ??
                      selectedPreset.colors?.[key] ??
                      '#000000'
                    return (
                      <div
                        key={key}
                        className="flex items-center gap-3 rounded-2xl border border-white/50 bg-white/35 px-3 py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.75)]"
                      >
                        <span className="flex-1 text-sm font-medium text-slate-800">
                          {KEY_LABELS[key]}
                        </span>
                        <span className="font-mono text-[11px] text-slate-600">
                          {color}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            const rect =
                              e.currentTarget.getBoundingClientRect()
                            setPickerAnchor({
                              cx: rect.left + rect.width / 2,
                              cy: rect.top + rect.height / 2,
                            })
                            setPickerKey(key)
                          }}
                          aria-label={`Editar ${KEY_LABELS[key]}`}
                          className="size-8 shrink-0 rounded-full border-2 border-white shadow-[0_2px_6px_rgba(2,32,71,0.3),inset_0_1px_0_rgba(255,255,255,0.9)] transition hover:scale-105 active:scale-95"
                          style={{ background: color }}
                        />
                      </div>
                    )
                  })}
                </div>

                {selectedOverrides &&
                  Object.keys(selectedOverrides).length > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        resetBackgroundColors(selectedPreset.id)
                      }
                      className="mx-auto flex items-center gap-1.5 rounded-full border border-white/60 bg-white/45 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-white/70 active:scale-95"
                    >
                      <RotateCcw className="size-3.5" />
                      Restablecer colores
                    </button>
                  )}
              </>
            ) : (
              selectedPreset.bubbles !== true && (
                <div className="rounded-2xl border border-white/60 bg-white/35 px-4 py-3 text-center text-sm text-slate-700">
                  Este fondo no permite personalizar opciones.
                </div>
              )
            )}

            {selectedPreset.bubbles === true && (
              <div className="flex items-center gap-3 rounded-2xl border border-white/50 bg-white/35 px-3 py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.75)]">
                <span className="flex-1 text-sm font-medium text-slate-800">
                  Burbujas Aero
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={bubblesEnabled}
                  aria-label="Alternar burbujas Aero"
                  onClick={() =>
                    setBubbles(selectedPreset.id, !bubblesEnabled)
                  }
                  className={`relative h-6 w-11 shrink-0 rounded-full border transition-colors ${bubblesEnabled
                      ? 'border-sky-400 bg-sky-400/80 shadow-[inset_0_1px_2px_rgba(2,32,71,0.25)]'
                      : 'border-white/60 bg-white/40 shadow-[inset_0_1px_2px_rgba(2,32,71,0.15)]'
                    }`}
                >
                  <span
                    className={`absolute top-0.5 size-5 rounded-full border border-white bg-white shadow-[0_1px_3px_rgba(0,0,0,0.3)] transition-all duration-200 ${bubblesEnabled ? 'left-[22px]' : 'left-0.5'
                      }`}
                  />
                </button>
              </div>
            )}
          </div>
        ) : (
          <NoResults label="Fondo no encontrado" />
        )}
      </div>

      {pickerKey &&
        pickerValue !== null &&
        selectedPreset &&
        pickerPos &&
        createPortal(
          <ColorPickerPanel
            key={pickerKey}
            label={KEY_LABELS[pickerKey]}
            value={pickerValue}
            onChange={(v) =>
              setBackgroundColor(selectedPreset.id, pickerKey, v)
            }
            onClose={() => setPickerKey(null)}
            initialLeft={pickerPos.left}
            initialTop={pickerPos.top}
            width={PANEL_W}
          />,
          document.body,
        )}
    </div>
  )
}

function BackgroundPreview({
  preset,
  overrides,
  big = false,
}: {
  preset: BackgroundPreset
  overrides?: Partial<BackgroundColors>
  big?: boolean
}) {
  return (
    <div
      className={`relative overflow-hidden ${big
          ? 'aspect-video w-full'
          : 'aspect-[16/10] w-full rounded-[22px] border border-white/60 shadow-[0_8px_20px_-6px_rgba(2,32,71,0.35)]'
        }`}
    >
      <BackgroundScene preset={preset} overrides={overrides} preview />
    </div>
  )
}

function ColorPickerPanel({
  value,
  onChange,
  onClose,
  label,
  initialLeft,
  initialTop,
  width,
}: {
  value: string
  onChange: (v: string) => void
  onClose: () => void
  label: string
  initialLeft: number
  initialTop: number
  width: number
}) {
  const dragControls = useDragControls()
  const [initPos] = useState({ left: initialLeft, top: initialTop })
  const initial = hexToHsl(value)
  const [h, setH] = useState(initial.h)
  const [s, setS] = useState(initial.s)
  const [l, setL] = useState(initial.l)
  const [hexInput, setHexInput] = useState(value)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const updateHsl = (nh: number, ns: number, nl: number) => {
    setH(nh)
    setS(ns)
    setL(nl)
    const hex = hslToHex(nh, ns, nl)
    setHexInput(hex)
    onChange(hex)
  }

  const updateHex = (raw: string) => {
    setHexInput(raw)
    const trimmed = raw.trim()
    const hex = trimmed.startsWith('#') ? trimmed : `#${trimmed}`
    if (isValidHex(hex)) {
      const normalized = hex.toLowerCase()
      const hsl = hexToHsl(normalized)
      setH(hsl.h)
      setS(hsl.s)
      setL(hsl.l)
      onChange(normalized)
    }
  }

  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280
  const vh = typeof window !== 'undefined' ? window.innerHeight : 720
  const dragConstraints = {
    top: 12 - initPos.top,
    left: 12 - initPos.left,
    right: vw - initPos.left - width - 12,
    bottom: vh - initPos.top - 80,
  }

  const preview = hslToHex(h, s, l)
  const hueTrack =
    'linear-gradient(to right, #ff0000 0%, #ffff00 16.66%, #00ff00 33.33%, #00ffff 50%, #0000ff 66.66%, #ff00ff 83.33%, #ff0000 100%)'
  const satTrack = `linear-gradient(to right, hsl(${h}, 0%, ${l}%), hsl(${h}, 100%, ${l}%))`
  const lightTrack = `linear-gradient(to right, hsl(${h}, ${s}%, 0%), hsl(${h}, ${s}%, 50%), hsl(${h}, ${s}%, 100%))`

  return (
    <motion.div
      drag
      dragControls={dragControls}
      dragListener={false}
      dragMomentum={false}
      dragElastic={0}
      dragConstraints={dragConstraints}
      style={{
        position: 'fixed',
        left: initPos.left,
        top: initPos.top,
        width,
        zIndex: 1000,
      }}
      className="rounded-3xl border border-white/60 bg-white/70 p-4 shadow-[0_16px_48px_-12px_rgba(2,32,71,0.55),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-2xl"
    >
      <div
        onPointerDown={(e) => dragControls.start(e)}
        className="mb-3 flex cursor-grab select-none items-center justify-between border-b border-white/40 pb-2 active:cursor-grabbing"
      >
        <span className="text-sm font-semibold text-slate-900">{label}</span>
        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={onClose}
          aria-label="Cerrar"
          className="flex size-7 items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-200/80"
        >
          <X className="size-4" strokeWidth={2.5} />
        </button>
      </div>

      <div className="mb-3 flex items-center gap-3">
        <div
          className="size-12 shrink-0 rounded-2xl border border-white/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_2px_6px_rgba(2,32,71,0.2)]"
          style={{ background: preview }}
        />
        <div className="flex-1">
          <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-slate-500">
            Hex
          </label>
          <input
            type="text"
            value={hexInput}
            onChange={(e) => updateHex(e.target.value)}
            maxLength={7}
            className="w-full rounded-xl border border-white/60 bg-white/75 px-2.5 py-1.5 font-mono text-sm text-slate-800 outline-none focus:border-slate-400"
          />
        </div>
      </div>

      <div className="space-y-2">
        <SliderRow
          label="H"
          value={h}
          min={0}
          max={360}
          onChange={(v) => updateHsl(v, s, l)}
          track={hueTrack}
        />
        <SliderRow
          label="S"
          value={s}
          min={0}
          max={100}
          onChange={(v) => updateHsl(h, v, l)}
          track={satTrack}
        />
        <SliderRow
          label="L"
          value={l}
          min={0}
          max={100}
          onChange={(v) => updateHsl(h, s, v)}
          track={lightTrack}
        />
      </div>
    </motion.div>
  )
}

function SliderRow({
  label,
  value,
  min,
  max,
  onChange,
  track,
}: {
  label: string
  value: number
  min: number
  max: number
  onChange: (v: number) => void
  track: string
}) {
  const pct = ((value - min) / (max - min)) * 100
  return (
    <div className="flex items-center gap-2">
      <span className="w-4 text-xs font-semibold text-slate-600">{label}</span>
      <div className="relative h-5 flex-1">
        <div
          className="absolute inset-0 rounded-full"
          style={{ background: track }}
        />
        <input
          type="range"
          min={min}
          max={max}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="absolute inset-0 w-full cursor-pointer opacity-0"
        />
        <div
          className="pointer-events-none absolute top-1/2 size-4 -translate-y-1/2 -translate-x-1/2 rounded-full border-2 border-white shadow-[0_1px_3px_rgba(0,0,0,0.4)]"
          style={{ left: `${pct}%`, background: '#fff' }}
        />
      </div>
      <span className="w-9 text-right text-[11px] tabular-nums text-slate-600">
        {value}
      </span>
    </div>
  )
}

function NoResults({ label }: { label: string }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-1 text-center">
      <p className="text-sm font-semibold text-slate-800">{label}</p>
      <p className="text-xs text-slate-600">Prueba con otro término</p>
    </div>
  )
}