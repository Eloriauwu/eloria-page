import type { CSSProperties } from 'react'

const RAYS = [
  { left: 8, width: 10, dur: 16, delay: 0 },
  { left: 26, width: 14, dur: 20, delay: -4 },
  { left: 48, width: 9, dur: 18, delay: -9 },
  { left: 64, width: 12, dur: 22, delay: -2 },
  { left: 82, width: 8, dur: 17, delay: -13 },
]

export function UnderwaterScene({ preview = false }: { preview?: boolean }) {
  return (
    <div className="absolute inset-0 overflow-hidden">
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(900px 500px at 50% -10%, rgba(186,230,253,0.35), transparent 60%),' +
            'linear-gradient(180deg, #0b4d6b 0%, #0a3a58 32%, #082c46 58%, #041a2c 82%, #02101c 100%)',
        }}
      />

      {RAYS.map((r, i) => (
        <div
          key={i}
          className="bg-anim absolute -top-[15%] h-[120%] blur-md"
          style={{
            left: `${r.left}%`,
            width: `${r.width}%`,
            background:
              'linear-gradient(to bottom, rgba(190,240,255,0.55) 0%, rgba(190,240,255,0.18) 40%, rgba(190,240,255,0) 78%)',
            mixBlendMode: 'screen',
            ...(preview
              ? {}
              : ({
                  animation: `underwater-ray ${r.dur}s ease-in-out ${r.delay}s infinite`,
                } as CSSProperties)),
          }}
        />
      ))}

      <div
        className="absolute inset-x-0 bottom-0 h-[45%] opacity-60"
        style={{
          background:
            'radial-gradient(600px 220px at 30% 100%, rgba(103,232,249,0.35), transparent 70%),' +
            'radial-gradient(700px 260px at 70% 100%, rgba(45,212,191,0.28), transparent 70%)',
        }}
      />
    </div>
  )
}