export interface BackgroundColors {
  g1: string
  g2: string
  g3: string
  g4: string
  b1: string
  b2: string
  b3: string
}

export type BackgroundColorKey = keyof BackgroundColors
export type BackgroundKind = 'gradient' | 'aurora' | 'starfield' | 'underwater'

export interface BackgroundPreset {
  id: string
  name: string
  kind: BackgroundKind
  /** Fondo con animación continua: las ventanas bajan el blur */
  animated: boolean
  /**
   * Si es true, este preset admite burbujas Aero encima (y por tanto
   * muestra un toggle en la app de Fondos). Si falta o es false, nunca se dibujan.
   */
  bubbles?: boolean
  /** Solo para kind === 'gradient' */
  colors?: BackgroundColors
  editable?: BackgroundColorKey[]
  angle?: number
}

export const DEFAULT_COLORS: BackgroundColors = {
  g1: '#60a5fa',
  g2: '#22d3ee',
  g3: '#2dd4bf',
  g4: '#86efac',
  b1: '#ffffff',
  b2: '#2dd4bf',
  b3: '#ffffff',
}

export const BACKGROUNDS: BackgroundPreset[] = [
  {
    id: 'aero-classic',
    name: 'Aero Clásico',
    kind: 'gradient',
    animated: false,
    bubbles: true,
    colors: DEFAULT_COLORS,
    editable: ['g1', 'g2', 'g3', 'g4', 'b1', 'b2', 'b3'],
    angle: 165,
  },
  {
    id: 'aurora',
    name: 'Aurora',
    kind: 'aurora',
    animated: true,
    bubbles: false,
  },
  {
    id: 'starfield',
    name: 'Starfield',
    kind: 'starfield',
    animated: true,
    bubbles: false,
  },
  {
    id: 'underwater',
    name: 'Underwater',
    kind: 'underwater',
    animated: true,
    bubbles: true,
  },
]

export const DEFAULT_BACKGROUND_ID = 'aero-classic'

export const KEY_LABELS: Record<BackgroundColorKey, string> = {
  g1: 'Degradado · Inicio',
  g2: 'Degradado · Medio 1',
  g3: 'Degradado · Medio 2',
  g4: 'Degradado · Fin',
  b1: 'Resplandor izquierdo',
  b2: 'Resplandor derecho',
  b3: 'Resplandor central',
}