import { useEffect } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { hexWithAlpha } from '@/lib/color'
import type { BackgroundColors } from '../presets'

interface Props {
  colors: BackgroundColors
  angle: number
  preview?: boolean
}

export function GradientScene({ colors, angle, preview = false }: Props) {
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 40, damping: 18, mass: 0.8 })
  const sy = useSpring(my, { stiffness: 40, damping: 18, mass: 0.8 })

  useEffect(() => {
    if (preview) return
    const onMove = (e: PointerEvent) => {
      mx.set((e.clientX / window.innerWidth - 0.5) * 2)
      my.set((e.clientY / window.innerHeight - 0.5) * 2)
    }
    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [mx, my, preview])

  const bx1 = useTransform(sx, (v) => v * -70)
  const by1 = useTransform(sy, (v) => v * -50)
  const bx2 = useTransform(sx, (v) => v * 90)
  const by2 = useTransform(sy, (v) => v * 60)
  const bx3 = useTransform(sx, (v) => v * -35)
  const by3 = useTransform(sy, (v) => v * 80)

  const baseBackground =
    `radial-gradient(1200px 700px at 12% -10%, rgba(255,255,255,0.55), transparent 60%),` +
    `radial-gradient(1000px 600px at 88% 112%, ${hexWithAlpha(colors.b2, 0.5)}, transparent 60%),` +
    `linear-gradient(${angle}deg, ${colors.g1} 0%, ${colors.g2} 45%, ${colors.g3} 76%, ${colors.g4} 100%)`

  return (
    <div className="absolute inset-0 overflow-hidden">
      <div className="absolute inset-0" style={{ background: baseBackground }} />

      <motion.div
        style={{
          x: bx1,
          y: by1,
          background: `radial-gradient(circle at 30% 30%, ${hexWithAlpha(colors.b1, 0.75)}, ${hexWithAlpha(colors.b1, 0.35)} 45%, transparent 70%)`,
        }}
        className="absolute -left-40 -top-48 size-[44rem] rounded-full blur-3xl"
      />
      <motion.div
        style={{
          x: bx2,
          y: by2,
          background: `radial-gradient(circle at 60% 60%, ${hexWithAlpha(colors.b2, 0.6)}, ${hexWithAlpha(colors.b2, 0.3)} 50%, transparent 72%)`,
        }}
        className="absolute -bottom-56 -right-40 size-[50rem] rounded-full blur-3xl"
      />
      <motion.div
        style={{
          x: bx3,
          y: by3,
          background: `radial-gradient(circle at 50% 50%, ${hexWithAlpha(colors.b3, 0.4)}, ${hexWithAlpha(colors.b3, 0.25)} 55%, transparent 75%)`,
        }}
        className="absolute left-[30%] top-[22%] size-[34rem] rounded-full blur-3xl"
      />
    </div>
  )
}