import type { CSSProperties } from 'react'
import { useEffect, useMemo } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'

const BUBBLE_COUNT = 16

export function Background() {
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 40, damping: 18, mass: 0.8 })
  const sy = useSpring(my, { stiffness: 40, damping: 18, mass: 0.8 })

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      mx.set((e.clientX / window.innerWidth - 0.5) * 2)
      my.set((e.clientY / window.innerHeight - 0.5) * 2)
    }
    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [mx, my])

  const bx1 = useTransform(sx, (v) => v * -70)
  const by1 = useTransform(sy, (v) => v * -50)
  const bx2 = useTransform(sx, (v) => v * 90)
  const by2 = useTransform(sy, (v) => v * 60)
  const bx3 = useTransform(sx, (v) => v * -35)
  const by3 = useTransform(sy, (v) => v * 80)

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
      {/* Gradiente base */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(1200px 700px at 12% -10%, rgba(255,255,255,0.55), transparent 60%),' +
            'radial-gradient(1000px 600px at 88% 112%, rgba(52,211,153,0.5), transparent 60%),' +
            'linear-gradient(165deg, #60a5fa 0%, #22d3ee 45%, #2dd4bf 76%, #86efac 100%)',
        }}
      />

      {/* Blobs que reaccionan al cursor */}
      <motion.div
        style={{ x: bx1, y: by1 }}
        className="absolute -left-40 -top-48 size-[44rem] rounded-full bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.75),rgba(125,211,252,0.35)_45%,transparent_70%)] blur-3xl"
      />
      <motion.div
        style={{ x: bx2, y: by2 }}
        className="absolute -bottom-56 -right-40 size-[50rem] rounded-full bg-[radial-gradient(circle_at_60%_60%,rgba(167,243,208,0.6),rgba(45,212,191,0.3)_50%,transparent_72%)] blur-3xl"
      />
      <motion.div
        style={{ x: bx3, y: by3 }}
        className="absolute left-[30%] top-[22%] size-[34rem] rounded-full bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.4),rgba(96,165,250,0.25)_55%,transparent_75%)] blur-3xl"
      />

      {/* Burbujas estilo Frutiger Aero */}
      {bubbles.map((b) => (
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

      {/* Brillo superior */}
      <div className="absolute inset-x-0 top-0 h-40 bg-linear-to-b from-white/40 to-transparent" />
    </div>
  )
}