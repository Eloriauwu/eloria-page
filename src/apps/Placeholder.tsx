import { APP_META, type AppId } from './meta'

export function Placeholder({ appId }: { appId: AppId }) {
  const meta = APP_META[appId]
  const Icon = meta.icon

  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
      <span
        className={`flex size-14 items-center justify-center rounded-2xl border border-white/60 bg-linear-to-br ${meta.accent} shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_6px_14px_rgba(2,32,71,0.25)]`}
      >
        <Icon
          className="size-7 text-white drop-shadow-[0_2px_4px_rgba(2,32,71,0.45)]"
          strokeWidth={1.9}
        />
      </span>
      <p className="text-sm font-semibold text-slate-800">{meta.title}</p>
      <p className="max-w-56 text-xs text-slate-600">
        Esta aplicación todavía está en construcción. Vuelve pronto ✨
      </p>
    </div>
  )
}