import { ChevronLeft, ChevronRight, Search } from 'lucide-react'

interface AppToolbarProps {
  canGoBack?: boolean
  canGoForward?: boolean
  onBack?: () => void
  onForward?: () => void
  searchValue?: string
  onSearchChange?: (value: string) => void
  searchPlaceholder?: string
  showSearch?: boolean
  title?: string
}

const navBtn =
  'flex size-8 items-center justify-center rounded-xl text-slate-700 transition hover:bg-white/60 active:bg-white/80 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:active:bg-transparent'

export function AppToolbar({
  canGoBack = false,
  canGoForward = false,
  onBack,
  onForward,
  searchValue = '',
  onSearchChange,
  searchPlaceholder = 'Buscar…',
  showSearch = true,
  title,
}: AppToolbarProps) {
  return (
    <div
      className={`flex shrink-0 items-center gap-2 rounded-2xl border border-white/60 bg-white/35 p-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_2px_8px_rgba(2,32,71,0.15)] backdrop-blur-md ${
        showSearch ? 'w-full' : 'w-fit self-start'
      }`}
    >
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={onBack}
          disabled={!canGoBack || !onBack}
          aria-label="Atrás"
          className={navBtn}
        >
          <ChevronLeft className="size-4" strokeWidth={2.5} />
        </button>
        <button
          type="button"
          onClick={onForward}
          disabled={!canGoForward || !onForward}
          aria-label="Adelante"
          className={navBtn}
        >
          <ChevronRight className="size-4" strokeWidth={2.5} />
        </button>
      </div>

      {showSearch && (
        <>
          <span className="h-5 w-px shrink-0 bg-white/60" />
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-slate-500" />
            <input
              type="search"
              value={searchValue}
              onChange={(e) => onSearchChange?.(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  onSearchChange?.('')
                  e.currentTarget.blur()
                }
              }}
              placeholder={searchPlaceholder}
              disabled={!onSearchChange}
              className="w-full rounded-xl border border-white/50 bg-white/55 py-1.5 pl-8 pr-3 text-sm text-slate-800 outline-none placeholder:text-slate-500 focus:border-white/80 focus:bg-white/75 disabled:opacity-60"
            />
          </div>
        </>
      )}

      {!showSearch && title && (
        <>
          <span className="h-5 w-px shrink-0 bg-white/60" />
          <span className="max-w-44 truncate px-1 text-sm font-semibold text-slate-800">
            {title}
          </span>
        </>
      )}
    </div>
  )
}