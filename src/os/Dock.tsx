import { APP_LIST } from '@/apps/meta'
import { useOS } from './store'

export function Dock() {
  const windows = useOS((s) => s.windows)
  const activeId = useOS((s) => s.activeId)
  const dockClick = useOS((s) => s.dockClick)

  return (
    <div className="relative z-30 flex shrink-0 justify-center pb-3 pt-1.5">
      <nav className="flex items-end gap-2 rounded-[26px] border border-white/50 bg-white/25 px-3 pb-2 pt-2 shadow-[0_12px_36px_-8px_rgba(2,32,71,0.5),inset_0_1px_0_rgba(255,255,255,0.85),inset_0_-1px_0_rgba(255,255,255,0.25)] backdrop-blur-2xl">
        {APP_LIST.map((app) => {
          const Icon = app.icon
          const win = windows.find((w) => w.id === app.id)
          const isOpen = !!win
          const isActive = activeId === app.id && !!win && !win.minimized

          return (
            <button
              key={app.id}
              onClick={() => dockClick(app.id)}
              className="group relative flex flex-col items-center"
              aria-label={app.title}
            >
              <span className="pointer-events-none absolute -top-9 whitespace-nowrap rounded-lg border border-white/40 bg-slate-900/70 px-2 py-0.5 text-[11px] font-medium text-white opacity-0 backdrop-blur-md transition group-hover:opacity-100">
                {app.title}
              </span>
              <span
                className={`flex size-12 items-center justify-center rounded-[14px] border border-white/60 bg-linear-to-br ${app.accent} shadow-[0_4px_10px_rgba(2,32,71,0.3),inset_0_1px_0_rgba(255,255,255,0.9),inset_0_-2px_4px_rgba(255,255,255,0.25)] transition duration-200 group-hover:-translate-y-1.5 group-hover:scale-110 ${
                  isActive ? 'ring-2 ring-white/70' : ''
                }`}
              >
                <Icon
                  className="size-6 text-white drop-shadow-[0_2px_3px_rgba(2,32,71,0.45)]"
                  strokeWidth={1.9}
                />
              </span>
              <span
                className={`mt-1.5 h-1 w-1 rounded-full bg-white shadow-[0_0_4px_rgba(255,255,255,0.8)] transition ${
                  isOpen ? 'opacity-100' : 'opacity-0'
                }`}
              />
            </button>
          )
        })}
      </nav>
    </div>
  )
}