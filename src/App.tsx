import { Background } from '@/os/Background'
import { CustomCursor } from '@/os/CustomCursor'
import { TopBar } from '@/os/TopBar'
import { Desktop } from '@/os/Desktop'
import { WindowManager } from '@/os/WindowManager'
import { DockLayer } from '@/os/Dock'

export default function App() {
  return (
    <div className="fixed inset-0 overflow-hidden font-sans text-slate-900 antialiased">
      <Background />

      <div className="relative z-10 h-full">
        <TopBar />
        <Desktop />
        <WindowManager />
        <DockLayer />
      </div>

      <CustomCursor />
    </div>
  )
}