import { Sparkles } from 'lucide-react'

export function AboutApp() {
  return (
    <div className="flex h-full flex-col gap-4">
      <div className="flex items-center gap-4">
        <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl border border-white/60 bg-linear-to-br from-sky-300 via-cyan-400 to-emerald-400 text-2xl font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_6px_14px_rgba(2,32,71,0.25)]">
          E
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">Eloria</h1>
          <p className="text-sm text-slate-700">
            Desarrolladora · Dibujante aficionada · Gamer
          </p>
        </div>
      </div>

      <p className="text-sm leading-relaxed text-slate-800/90">
        ¡Hola! Bienvenido/a a mi pequeño rincón en forma de sistema operativo.
        Aquí puedes curiosear mis redes, ver dibujos, conocer a mis amigos y
        dejarme un mensajito si te apetece. ✨
      </p>

      <div className="flex flex-wrap gap-2">
        {['React', 'TypeScript', 'Vite', 'Tailwind', 'pnpm'].map((t) => (
          <span
            key={t}
            className="rounded-full border border-white/60 bg-white/45 px-3 py-1 text-xs font-semibold text-slate-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]"
          >
            {t}
          </span>
        ))}
      </div>

      <div className="mt-auto flex items-center gap-1.5 text-xs text-slate-600">
        <Sparkles className="size-3.5" />
        Arrastra las ventanas, maximízalas o ciérralas como en un OS real.
      </div>
    </div>
  )
}