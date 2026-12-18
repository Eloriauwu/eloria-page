import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { APP_META, type AppId } from '@/apps/meta'
import {
  DEFAULT_BACKGROUND_ID,
  type BackgroundColors,
} from '@/apps/backgrounds/presets'

export interface WindowState {
  id: AppId
  x: number
  y: number
  width: number
  height: number
  z: number
  minimized: boolean
  maximized: boolean
  prev?: { x: number; y: number; width: number; height: number }
}

interface ShowDesktopSnapshot {
  minimizedById: Partial<Record<AppId, boolean>>
  activeId: AppId | null
}

interface OSState {
  windows: WindowState[]
  activeId: AppId | null
  topZ: number
  soundEnabled: boolean
  showDesktopSnapshot: ShowDesktopSnapshot | null
  iconPositions: Partial<Record<AppId, { x: number; y: number }>>
  dockPinned: AppId[]

  bubblesByBackground: Record<string, boolean>
  setBubbles: (bgId: string, enabled: boolean) => void

  activeBackgroundId: string
  backgroundOverrides: Record<string, Partial<BackgroundColors>>
  setBackground: (id: string) => void
  setBackgroundColor: (
    bgId: string,
    key: keyof BackgroundColors,
    value: string,
  ) => void
  resetBackgroundColors: (bgId: string) => void

  openApp: (id: AppId) => void
  close: (id: AppId) => void
  focus: (id: AppId) => void
  minimize: (id: AppId) => void
  toggleMaximize: (id: AppId) => void
  updateRect: (
    id: AppId,
    rect: Partial<Pick<WindowState, 'x' | 'y' | 'width' | 'height'>>,
  ) => void
  unmaximizeAt: (
    id: AppId,
    rect: { x: number; y: number; width: number; height: number },
  ) => void
  dockClick: (id: AppId) => void
  toggleSound: () => void
  showDesktop: () => void
  setIconPosition: (id: AppId, pos: { x: number; y: number }) => void
  pinToDock: (id: AppId) => void
  unpinFromDock: (id: AppId) => void
  reorderDock: (id: AppId, toIndex: number) => void
}

const pickTopActive = (
  windows: WindowState[],
  excludeId: AppId,
): AppId | null => {
  const candidates = windows.filter(
    (w) => w.id !== excludeId && !w.minimized,
  )
  if (candidates.length === 0) return null
  return candidates.reduce((a, b) => (a.z > b.z ? a : b)).id
}

export const useOS = create<OSState>()(
  persist(
    (set, get) => ({
      windows: [],
      activeId: null,
      topZ: 0,
      soundEnabled: true,
      showDesktopSnapshot: null,
      iconPositions: {},
      activeBackgroundId: DEFAULT_BACKGROUND_ID,
      backgroundOverrides: {},
      bubblesByBackground: {},
      dockPinned: ['about', 'socials'] as AppId[],

      openApp: (id) => {
        const { windows, topZ } = get()
        const z = topZ + 1
        const existing = windows.find((w) => w.id === id)
        if (existing) {
          set({
            topZ: z,
            activeId: id,
            showDesktopSnapshot: null,
            windows: windows.map((w) =>
              w.id === id ? { ...w, z, minimized: false } : w,
            ),
          })
          return
        }
        const meta = APP_META[id]
        const offset = windows.length % 6
        const maxX = Math.max(0, window.innerWidth - meta.size.width - 32)
        const maxY = Math.max(0, window.innerHeight - meta.size.height - 128)
        const x = Math.min(96 + offset * 36, maxX)
        const y = Math.min(48 + offset * 32, maxY)
        set({
          topZ: z,
          activeId: id,
          showDesktopSnapshot: null,
          windows: [
            ...windows,
            {
              id,
              x,
              y,
              width: meta.size.width,
              height: meta.size.height,
              z,
              minimized: false,
              maximized: false,
            },
          ],
        })
      },

      focus: (id) => {
        const { windows, activeId, topZ } = get()
        if (activeId === id) return
        const z = topZ + 1
        set({
          topZ: z,
          activeId: id,
          windows: windows.map((w) =>
            w.id === id ? { ...w, z, minimized: false } : w,
          ),
        })
      },

      minimize: (id) => {
        set((s) => ({
          activeId:
            s.activeId === id ? pickTopActive(s.windows, id) : s.activeId,
          windows: s.windows.map((w) =>
            w.id === id ? { ...w, minimized: true } : w,
          ),
        }))
      },

      close: (id) => {
        set((s) => ({
          activeId:
            s.activeId === id ? pickTopActive(s.windows, id) : s.activeId,
          showDesktopSnapshot: null,
          windows: s.windows.filter((w) => w.id !== id),
        }))
      },

      toggleMaximize: (id) => {
        set((s) => ({
          windows: s.windows.map((w) => {
            if (w.id !== id) return w
            if (w.maximized) {
              const prev = w.prev ?? {
                x: w.x,
                y: w.y,
                width: w.width,
                height: w.height,
              }
              return { ...w, maximized: false, ...prev, prev: undefined }
            }
            return {
              ...w,
              maximized: true,
              prev: { x: w.x, y: w.y, width: w.width, height: w.height },
            }
          }),
        }))
      },

      updateRect: (id, rect) => {
        set((s) => ({
          windows: s.windows.map((w) =>
            w.id === id ? { ...w, ...rect } : w,
          ),
        }))
      },

      unmaximizeAt: (id, rect) => {
        set((s) => ({
          windows: s.windows.map((w) =>
            w.id === id
              ? { ...w, ...rect, maximized: false, prev: undefined }
              : w,
          ),
        }))
      },

      dockClick: (id) => {
        const { windows, activeId } = get()
        const win = windows.find((w) => w.id === id)
        if (!win || win.minimized) {
          get().openApp(id)
          return
        }
        if (activeId === id) {
          get().minimize(id)
          return
        }
        get().focus(id)
      },

      toggleSound: () => set((s) => ({ soundEnabled: !s.soundEnabled })),

      showDesktop: () => {
        const { windows, activeId, showDesktopSnapshot } = get()
        if (windows.length === 0) return
        const allMinimized = windows.every((w) => w.minimized)
        if (allMinimized) {
          if (showDesktopSnapshot) {
            set({
              windows: windows.map((w) => ({
                ...w,
                minimized: showDesktopSnapshot.minimizedById[w.id] ?? false,
              })),
              activeId: showDesktopSnapshot.activeId,
              showDesktopSnapshot: null,
            })
          } else {
            const visible = windows.map((w) => ({ ...w, minimized: false }))
            const highest = visible.reduce((a, b) => (a.z > b.z ? a : b))
            set({
              windows: visible,
              activeId: highest.id,
              showDesktopSnapshot: null,
            })
          }
          return
        }
        const minimizedById: Partial<Record<AppId, boolean>> = {}
        for (const w of windows) minimizedById[w.id] = w.minimized
        set({
          windows: windows.map((w) => ({ ...w, minimized: true })),
          activeId: null,
          showDesktopSnapshot: { minimizedById, activeId },
        })
      },

      setIconPosition: (id, pos) => {
        set((s) => ({ iconPositions: { ...s.iconPositions, [id]: pos } }))
      },

      pinToDock: (id) => {
        set((s) => {
          if (s.dockPinned.includes(id)) return s
          return { dockPinned: [...s.dockPinned, id] }
        })
      },

      unpinFromDock: (id) => {
        set((s) => {
          if (!s.dockPinned.includes(id)) return s
          return { dockPinned: s.dockPinned.filter((x) => x !== id) }
        })
      },

      reorderDock: (id, toIndex) => {
        set((s) => {
          const isPinned = s.dockPinned.includes(id)
          const next = isPinned
            ? s.dockPinned.filter((x) => x !== id)
            : [...s.dockPinned]
          const clamped = Math.max(0, Math.min(toIndex, next.length))
          next.splice(clamped, 0, id)
          return { dockPinned: next }
        })
      },
      setBackground: (id) => set({ activeBackgroundId: id }),

      setBackgroundColor: (bgId, key, value) => {
        set((s) => ({
          backgroundOverrides: {
            ...s.backgroundOverrides,
            [bgId]: { ...s.backgroundOverrides[bgId], [key]: value },
          },
        }))
      },

      resetBackgroundColors: (bgId) => {
        set((s) => {
          const next = { ...s.backgroundOverrides }
          delete next[bgId]
          return { backgroundOverrides: next }
        })
      },
      setBubbles: (bgId, enabled) => {
        set((s) => ({
          bubblesByBackground: { ...s.bubblesByBackground, [bgId]: enabled },
        }))
      },
    }),
    {
      name: 'eloria-os',
      partialize: (s) => ({
        iconPositions: s.iconPositions,
        soundEnabled: s.soundEnabled,
        dockPinned: s.dockPinned,
        activeBackgroundId: s.activeBackgroundId,
        backgroundOverrides: s.backgroundOverrides,
        bubblesByBackground: s.bubblesByBackground,
      }),
    },
  ),
)