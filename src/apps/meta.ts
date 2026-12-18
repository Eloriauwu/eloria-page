import {
  Gamepad2,
  Globe,
  Heart,
  Mail,
  Palette,
  PawPrint,
  Terminal,
  User,
  Wallpaper,
  type LucideIcon,
} from 'lucide-react'

export type AppId =
  | 'about'
  | 'socials'
  | 'art'
  | 'pets'
  | 'games'
  | 'friends'
  | 'guestbook'
  | 'backgrounds'
  | 'terminal'

export interface AppMeta {
  id: AppId
  title: string
  icon: LucideIcon
  /** clases de gradiente para el icono tipo "gema" */
  accent: string
  size: { width: number; height: number }
}

export const APP_META: Record<AppId, AppMeta> = {
  about: {
    id: 'about',
    title: 'Sobre mí',
    icon: User,
    accent: 'from-sky-300 via-sky-500 to-blue-600',
    size: { width: 520, height: 460 },
  },
  socials: {
    id: 'socials',
    title: 'Redes',
    icon: Globe,
    accent: 'from-cyan-300 via-teal-400 to-emerald-600',
    size: { width: 480, height: 380 },
  },
  art: {
    id: 'art',
    title: 'Arte',
    icon: Palette,
    accent: 'from-fuchsia-300 via-pink-400 to-rose-500',
    size: { width: 720, height: 520 },
  },
  pets: {
    id: 'pets',
    title: 'Mascotas',
    icon: PawPrint,
    accent: 'from-lime-300 via-emerald-400 to-teal-600',
    size: { width: 640, height: 520 },
  },
  backgrounds: {
    id: 'backgrounds',
    title: 'Fondos',
    icon: Wallpaper,
    accent: 'from-indigo-300 via-violet-500 to-fuchsia-600',
    size: { width: 640, height: 560 },
  },
  games: {
    id: 'games',
    title: 'Juegos favoritos',
    icon: Gamepad2,
    accent: 'from-violet-300 via-indigo-400 to-indigo-600',
    size: { width: 560, height: 480 },
  },
  friends: {
    id: 'friends',
    title: 'Amigos',
    icon: Heart,
    accent: 'from-rose-300 via-pink-400 to-fuchsia-500',
    size: { width: 480, height: 440 },
  },
  guestbook: {
    id: 'guestbook',
    title: 'Buzón anónimo',
    icon: Mail,
    accent: 'from-amber-200 via-orange-400 to-rose-500',
    size: { width: 460, height: 480 },
  },
  terminal: {
    id: 'terminal',
    title: 'Terminal',
    icon: Terminal,
    accent: 'from-slate-400 via-slate-600 to-slate-900',
    size: { width: 560, height: 360 },
  },
}

export const APP_LIST: AppMeta[] = Object.values(APP_META)

export const PINNED_APPS: AppId[] = ['about', 'socials', 'pets']