import { useState } from 'react'
import { Palette } from 'lucide-react'

type ArtTab = 'mine' | 'gifts'

const TABS: { id: ArtTab; label: string }[] = [
  { id: 'mine', label: 'Mis dibujos' },
  { id: 'gifts', label: 'Dibujos que me hicieron' },
]

export function ArtApp() {
  const [tab, setTab] = useState<ArtTab>('mine')

  return (
    <div className="flex h-full flex-col gap-3">
      {/* Menú interno de la app */}
      <div className="flex items-center gap-1 rounded-xl border border-white/50 bg-white/35 p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex-1 rounded-lg px-3 py-1.5 text-[13px] font-semibold transition ${
              tab === t.id
                ? 'bg-linear-to-b from-white/90 to-white/60 text-slate-900 shadow-[0_1px_4px_rgba(2,32,71,0.2),inset_0_1px_0_rgba(255,255,255,1)]'
                : 'text-slate-700/80 hover:bg-white/40'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Galería (placeholder por ahora) */}
      <div className="flex flex-1 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/60 bg-white/20 text-center">
        <Palette className="size-8 text-slate-600/70" />
        <p className="text-sm font-medium text-slate-700">
          {tab === 'mine'
            ? 'Aquí irán mis propios dibujos 🎨'
            : 'Aquí irán los dibujos que me regalaron 💝'}
        </p>
        <p className="text-xs text-slate-600/80">
          Próximamente: galería en grid con lightbox.
        </p>
      </div>
    </div>
  )
}