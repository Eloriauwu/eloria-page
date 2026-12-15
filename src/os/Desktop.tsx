import { APP_LIST } from '@/apps/meta'
import { useOS } from './store'

export function Desktop() {
  const openApp = useOS((s) => s.openApp)

  return (
    <div className="no-scrollbar absolute bottom-4 left-4 top-4 z-0 flex flex-col gap-4 overflow-y-auto pr-1">
      {APP_LIST.map((app) => {
        const Icon = app.icon
        return (
          <button
            key={app.id}
            onClick={() => openApp(app.id)}
            className="group flex w-24 flex-col items-center gap-1.5 rounded-2xl p-1.5 outline-none transition active:scale-95"
          >
            <span
              className={`flex size-14 items-center justify-center rounded-[18px] border border-white/60 bg-linear-to-br ${app.accent} shadow-[0_6px_16px_rgba(2,32,71,0.35),inset_0_1px_0_rgba(255,255,255,0.9),inset_0_-3px_6px_rgba(255,255,255,0.25)] transition duration-200 group-hover:-translate-y-0.5 group-hover:scale-105 group-hover:shadow-[0_10px_22px_rgba(2,32,71,0.4),inset_0_1px_0_rgba(255,255,255,0.95),inset_0_-3px_6px_rgba(255,255,255,0.3)]`}
            >
              <Icon
                className="size-7 text-white drop-shadow-[0_2px_4px_rgba(2,32,71,0.45)]"
                strokeWidth={1.9}
              />
            </span>
            <span className="max-w-full truncate rounded-md px-1.5 py-0.5 text-[12px] font-semibold text-white drop-shadow-[0_1px_2px_rgba(2,32,71,0.65)]">
              {app.title}
            </span>
          </button>
        )
      })}
    </div>
  )
}