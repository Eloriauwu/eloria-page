import type { CSSProperties } from 'react'

const anim = (name: string, duration: number, delay = 0): CSSProperties => ({
  animation: `${name} ${duration}s ease-in-out ${delay}s infinite`,
})

export function AuroraScene({ preview = false }: { preview?: boolean }) {
  return (
    <div className="absolute inset-0 overflow-hidden">
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(1000px 600px at 50% 115%, rgba(45,212,191,0.16), transparent 60%),' +
            'linear-gradient(180deg, #020617 0%, #041326 40%, #062036 70%, #04101c 100%)',
        }}
      />

      <div
        className="bg-anim absolute -left-[30%] -top-[25%] h-[110%] w-[85%] rounded-full opacity-70 blur-3xl"
        style={{
          background:
            'radial-gradient(ellipse at 50% 50%, rgba(74,222,128,0.62), rgba(45,212,191,0.28) 45%, transparent 72%)',
          ...(preview ? {} : anim('aurora-drift-a', 26)),
        }}
      />
      <div
        className="bg-anim absolute left-[10%] -top-[30%] h-[95%] w-[80%] rounded-full opacity-60 blur-3xl"
        style={{
          background:
            'radial-gradient(ellipse at 50% 50%, rgba(56,189,248,0.55), rgba(99,102,241,0.25) 50%, transparent 75%)',
          ...(preview ? {} : anim('aurora-drift-b', 31, -6)),
        }}
      />
      <div
        className="bg-anim absolute -right-[25%] -top-[10%] h-[90%] w-[70%] rounded-full opacity-55 blur-3xl"
        style={{
          background:
            'radial-gradient(ellipse at 50% 50%, rgba(168,85,247,0.5), rgba(236,72,153,0.2) 50%, transparent 75%)',
          ...(preview ? {} : anim('aurora-drift-c', 28, -12)),
        }}
      />
      <div
        className="bg-anim absolute inset-x-[-10%] top-[18%] h-[6%] opacity-50 blur-2xl"
        style={{
          background:
            'linear-gradient(90deg, transparent, rgba(134,239,172,0.8) 30%, rgba(125,211,252,0.85) 60%, transparent)',
          ...(preview ? {} : anim('aurora-drift-a', 20, -4)),
        }}
      />
    </div>
  )
}