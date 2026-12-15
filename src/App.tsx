import { Background } from '@/os/Background'
import { CustomCursor } from '@/os/CustomCursor'
import { TopBar } from '@/os/TopBar'
import { Desktop } from '@/os/Desktop'
import { WindowManager } from '@/os/WindowManager'
import { Dock } from '@/os/Dock'

export default function App() {
  return (
    <div className="fixed inset-0 overflow-hidden font-sans text-slate-900 antialiased">
      <Background />

      <div className="relative z-10 flex h-full flex-col">
        <TopBar />
        <main className="relative min-h-0 flex-1 overflow-hidden">
          <Desktop />
          <WindowManager />
        </main>
        <Dock />
      </div>

      <CustomCursor />
    </div>
  )
}