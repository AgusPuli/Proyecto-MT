import type { MouseEvent, ReactNode } from 'react'

export type RailKey = 'scales' | 'chords' | 'theory' | 'songs' | 'practice'

interface RailItem { key: RailKey; label: string; icon: ReactNode }

const svg = (children: ReactNode) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
)

const ITEMS: RailItem[] = [
  { key: 'scales',   label: 'Escalas',   icon: svg(<path d="M4 7h16M4 12h16M4 17h10" />) },
  { key: 'chords',   label: 'Acordes',   icon: svg(<><rect x="5" y="4" width="14" height="16" rx="1.5" /><path d="M5 9.3h14M5 14.7h14M12 4v16" /></>) },
  { key: 'theory',   label: 'Teoría',    icon: svg(<><circle cx="12" cy="12" r="8" /><circle cx="12" cy="4" r="1.6" fill="currentColor" /><circle cx="12" cy="12" r="2" /></>) },
  { key: 'songs',    label: 'Canciones', icon: svg(<><path d="M9 18V6l10-2v12" /><circle cx="7" cy="18" r="2" /><circle cx="17" cy="16" r="2" /></>) },
  { key: 'practice', label: 'Práctica',  icon: svg(<><circle cx="12" cy="12" r="8" /><path d="M10 8.5l5 3.5-5 3.5z" fill="currentColor" /></>) },
]

interface MobileRailProps {
  /** Sección con panel abierto (se resalta). */
  active: RailKey | null
  /** Secciones que no aplican (p. ej. acordes en el bajo, canciones en la app nativa). */
  hidden?: RailKey[]
  onSelect: (key: RailKey, e: MouseEvent<HTMLButtonElement>) => void
}

export const RAIL_W = 68

export default function MobileRail({ active, hidden = [], onSelect }: MobileRailProps) {
  return (
    <nav
      aria-label="Secciones"
      className="flex-shrink-0 amp-chassis border-r border-gray-800 p-1.5 flex flex-col gap-1 overflow-y-auto"
      style={{ width: RAIL_W }}
    >
      {ITEMS.filter(i => !hidden.includes(i.key)).map(item => {
        const on = active === item.key
        return (
          <button
            key={item.key}
            onClick={e => onSelect(item.key, e)}
            aria-pressed={on}
            className={`flex-shrink-0 h-14 rounded-[10px] flex flex-col items-center justify-center gap-0.5
              text-[11px] font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400
              ${on ? 'bg-amber-400/15 text-amber-300' : 'text-gray-400 hover:bg-gray-800 hover:text-gray-200'}`}
          >
            {item.icon}
            {item.label}
          </button>
        )
      })}
    </nav>
  )
}
