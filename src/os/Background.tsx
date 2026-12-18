import type { CSSProperties } from 'react'
import { useEffect, useMemo } from 'react'
import {
  BACKGROUNDS,
  DEFAULT_BACKGROUND_ID,
} from '@/apps/backgrounds/presets'
import { BackgroundScene } from '@/apps/backgrounds/BackgroundScene'
import { useOS } from './store'

const BUBBLE_COUNT = 16

export function Background() {
  const bgId = useOS((s) => s.activeBackgroundId)
  const overrides = useOS((s) => s.backgroundOverrides[bgId])
  const bubblesByBackground = useOS((s) => s.bubblesByBackground)
  const setBackground = useOS((s) => s.setBackground)

  const isValid = BACKGROUNDS.some((p) => p.id === bgId)
  const preset = isValid
    ? BACKGROUNDS.find((p) => p.id === bgId)!
    : BACKGROUNDS[0]

  useEffect(() => {
    if (!isValid) setBackground(DEFAULT_BACKGROUND_ID)
  }, [isValid, setBackground])

  const showBubbles =
    preset.bubbles === true && (bubblesByBackground[bgId] ?? true)

  const bubbles = useMemo(
    () =>
      Array.from({ length: BUBBLE_COUNT }, (_, i) => {
        const seed = i * 137.5
        const size = 14 + ((seed * 7) % 46)
        const left = (seed * 13) % 100
        const duration = 18 + ((seed * 3) % 22)
        const delay = -((seed * 5) % duration)
        const peak = 0.35 + ((seed * 3) % 0.4)
        return { size, left, duration, delay, peak, key: i }
      }),
    [],
  )

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <BackgroundScene preset={preset} overrides={overrides} />

      {showBubbles &&
        bubbles.map((b) => (
          <span
            key={b.key}
            className="aero-bubble"
            style={
              {
                left: `${b.left}%`,
                width: b.size,
                height: b.size,
                animationDuration: `${b.duration}s`,
                animationDelay: `${b.delay}s`,
                '--bubble-peak': b.peak,
              } as CSSProperties
            }
          />
        ))}

      {showBubbles && (
        <div className="absolute inset-x-0 top-0 h-40 bg-linear-to-b from-white/40 to-transparent" />
      )}
    </div>
  )
}