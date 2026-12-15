import { useEffect, useRef, useState } from 'react'
import { useOS } from './store'
import { Window } from './Window'
import { APP_COMPONENTS } from './registry'

export function WindowManager() {
  const ref = useRef<HTMLDivElement>(null)
  const [bounds, setBounds] = useState({ width: 0, height: 0 })
  const windows = useOS((s) => s.windows)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver((entries) => {
      const rect = entries[0].contentRect
      setBounds({ width: rect.width, height: rect.height })
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  return (
    <div ref={ref} className="absolute inset-0">
      {bounds.width > 0 &&
        windows
          .filter((w) => !w.minimized)
          .map((win) => {
            const App = APP_COMPONENTS[win.id]
            return (
              <Window key={win.id} win={win} bounds={bounds}>
                <App />
              </Window>
            )
          })}
    </div>
  )
}