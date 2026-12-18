import { useEffect, useRef } from 'react'

interface Star {
  x: number
  y: number
  r: number
  vx: number
  vy: number
  base: number
  tw: number
  phase: number
  hue: number
}

export function StarfieldScene({ preview = false }: { preview?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let w = 0
    let h = 0
    let stars: Star[] = []

    const seed = () => {
      const count = Math.max(70, Math.min(240, Math.round((w * h) / 11000)))
      stars = Array.from({ length: count }, () => {
        const depth = Math.random()
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          r: 0.6 + depth * 1.6,
          vx: (Math.random() - 0.5) * 0.05 * (0.4 + depth),
          vy: (Math.random() - 0.5) * 0.05 * (0.4 + depth),
          base: 0.35 + depth * 0.5,
          tw: 0.6 + Math.random() * 1.8,
          phase: Math.random() * Math.PI * 2,
          hue: Math.random() < 0.2 ? 1 : 0,
        }
      })
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      w = rect.width
      h = rect.height
      canvas.width = Math.max(1, Math.round(w * dpr))
      canvas.height = Math.max(1, Math.round(h * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      seed()
    }

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h)
      for (const s of stars) {
        if (!preview) {
          s.x += s.vx
          s.y += s.vy
          if (s.x < -4) s.x = w + 4
          if (s.x > w + 4) s.x = -4
          if (s.y < -4) s.y = h + 4
          if (s.y > h + 4) s.y = -4
        }
        const twinkle = 0.6 + 0.4 * Math.sin(t * 0.001 * s.tw + s.phase)
        const alpha = s.base * twinkle
        const color = s.hue ? '190,240,255' : '255,255,255'
        ctx.fillStyle = `rgba(${color},${alpha.toFixed(3)})`
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
        ctx.fill()
        if (s.r > 1.5) {
          const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 5)
          g.addColorStop(0, `rgba(${color},${(alpha * 0.35).toFixed(3)})`)
          g.addColorStop(1, `rgba(${color},0)`)
          ctx.fillStyle = g
          ctx.beginPath()
          ctx.arc(s.x, s.y, s.r * 5, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    }

    let raf = 0
    const loop = (t: number) => {
      draw(t)
      raf = requestAnimationFrame(loop)
    }

    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    if (preview) {
      draw(0)
      return () => ro.disconnect()
    }

    raf = requestAnimationFrame(loop)
    const onVis = () => {
      cancelAnimationFrame(raf)
      if (!document.hidden) raf = requestAnimationFrame(loop)
    }
    document.addEventListener('visibilitychange', onVis)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [preview])

  return (
    <div
      className="absolute inset-0"
      style={{
        background:
          'radial-gradient(1200px 800px at 70% 10%, rgba(56,189,248,0.10), transparent 60%),' +
          'linear-gradient(180deg, #02060f 0%, #030712 55%, #010205 100%)',
      }}
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  )
}