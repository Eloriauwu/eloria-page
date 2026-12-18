import type { ComponentType } from 'react'
import type { AppId } from '@/apps/meta'
import { AboutApp } from '@/apps/AboutApp'
import { ArtApp } from '@/apps/ArtApp'
import { PetsApp } from '@/apps/PetsApp'
import { BackgroundsApp } from '@/apps/BackgroundsApp'
import { Placeholder } from '@/apps/Placeholder'

export const APP_COMPONENTS: Record<AppId, ComponentType> = {
  about: AboutApp,
  art: ArtApp,
  pets: PetsApp,
  backgrounds: BackgroundsApp,
  socials: () => <Placeholder appId="socials" />,
  games: () => <Placeholder appId="games" />,
  friends: () => <Placeholder appId="friends" />,
  guestbook: () => <Placeholder appId="guestbook" />,
  terminal: () => <Placeholder appId="terminal" />,
}