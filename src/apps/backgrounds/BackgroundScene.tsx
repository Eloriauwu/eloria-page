import {
  DEFAULT_COLORS,
  type BackgroundColors,
  type BackgroundPreset,
} from './presets'
import { GradientScene } from './scenes/GradientScene'
import { AuroraScene } from './scenes/AuroraScene'
import { StarfieldScene } from './scenes/StarfieldScene'
import { UnderwaterScene } from './scenes/UnderwaterScene'

interface Props {
  preset: BackgroundPreset
  overrides?: Partial<BackgroundColors>
  preview?: boolean
}

export function BackgroundScene({ preset, overrides, preview = false }: Props) {
  switch (preset.kind) {
    case 'gradient': {
      const colors: BackgroundColors = {
        ...(preset.colors ?? DEFAULT_COLORS),
        ...(overrides ?? {}),
      }
      return (
        <GradientScene
          colors={colors}
          angle={preset.angle ?? 165}
          preview={preview}
        />
      )
    }
    case 'aurora':
      return <AuroraScene preview={preview} />
    case 'starfield':
      return <StarfieldScene preview={preview} />
    case 'underwater':
      return <UnderwaterScene preview={preview} />
    default:
      return null
  }
}