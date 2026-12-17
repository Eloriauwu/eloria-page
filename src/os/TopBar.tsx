import { Sparkles } from 'lucide-react'
import { APP_META } from '@/apps/meta'
import { useOS } from './store'
import { TrayItems } from './Tray'
import { useCompactLayout } from './useCompactLayout'

export function TopBar() {
  const compact = useCompactLayout()
  const activeId = useOS((s) => s.activeId)
  const activeTitle = activeId ? APP_META[activeId].title : 'Escritorio'

  if (!compact) return null

  return (
    <header className="absolute inset-x-0 top-0 z-30 flex h-8 items-center justify-between border-b border-white/25 bg-white/15 px-3 text-[13px] font-medium text-white backdrop-blur-xl">
      <div className="flex min-w-0 items-center gap-2">
        <Sparkles className="size-3.5 shrink-0" />
        <span className="shrink-0 font-semibold drop-shadow-[0_1px_2px_rgba(2,32,71,0.4)]">
          EloriaOS
        </span>
        <span className="shrink-0 text-white/50">|</span>
        <span className="truncate text-white/85 drop-shadow-[0_1px_2px_rgba(2,32,71,0.4)]">
          {activeTitle}
        </span>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <TrayItems />
      </div>
    </header>
  )
}