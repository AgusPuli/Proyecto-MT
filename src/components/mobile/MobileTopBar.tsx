import { useEffect, useState } from 'react'
import { CHROMATIC_NOTES } from '../../data/notes'
import { MODES } from '../LabelToggle'
import type { ChordFilter, InstrumentType, LabelMode, NoteName } from '../../types'

export const TOPBAR_H = 52

interface MobileTopBarProps {
  root: NoteName
  onRootChange: (note: NoteName) => void
  scaleName: string
  onOpenScales: () => void
  instrument: InstrumentType
  onInstrumentChange: (inst: InstrumentType) => void
  labelMode: LabelMode
  onLabelChange: (mode: LabelMode) => void
  chordFilter: ChordFilter
  onChordFilterChange: (f: ChordFilter) => void
  showAllNotes: boolean
  onToggleAll: () => void
}

const INSTRUMENTS: { key: InstrumentType; label: string; on: string }[] = [
  { key: 'bass',   label: 'Bajo',     on: 'bg-amber-500 text-amber-950' },
  { key: 'guitar', label: 'Guitarra', on: 'bg-teal-500 text-teal-950' },
  { key: 'piano',  label: 'Piano',    on: 'bg-violet-400 text-violet-950' },
]

const FILTERS: { key: ChordFilter; label: string }[] = [
  { key: 'all',      label: 'Todas' },
  { key: 'triads',   label: 'Tríadas' },
  { key: 'sevenths', label: 'Séptimas' },
]

const PILL = `h-11 px-3 max-[760px]:px-2 rounded-[10px] border border-gray-700 bg-gray-800 text-gray-200 text-sm font-semibold
  flex items-center justify-between gap-1.5 flex-shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400`

const Chevron = () => (
  <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
    <path d="M3 4.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth={1.6} />
  </svg>
)

type Pop = 'root' | 'view' | null

export default function MobileTopBar(p: MobileTopBarProps) {
  const [pop, setPop] = useState<Pop>(null)
  const toggle = (which: Exclude<Pop, null>) => setPop(cur => (cur === which ? null : which))

  useEffect(() => {
    if (!pop) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setPop(null) }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [pop])

  const labelText = MODES.find(m => m.key === p.labelMode)?.label ?? 'Nota'

  return (
    <header
      className="relative flex-shrink-0 amp-cloth border-b border-gray-800 px-3 max-[760px]:px-2 flex items-center gap-2 max-[760px]:gap-1.5 z-40 shadow-[0_2px_10px_rgba(0,0,0,.6)]"
      style={{ height: TOPBAR_H }}
    >
      <h1 className="text-[15px] font-black text-amber-400 flex items-center gap-2 flex-shrink-0 mr-1">
        <span className="amp-lamp on" />
        <span className="hidden min-[760px]:inline">Bass<span className="text-teal-400">Theory</span></span>
      </h1>

      <button aria-label="Nota raíz" aria-expanded={pop === 'root'} onClick={() => toggle('root')}
        className={`${PILL} min-w-[64px]`}>
        <span>{p.root}</span><Chevron />
      </button>

      <button aria-label="Elegir escala" onClick={p.onOpenScales}
        className={`${PILL} min-w-0 max-w-[150px] max-[760px]:max-w-[120px]`}>
        <span className="truncate">{p.scaleName}</span><Chevron />
      </button>

      <div role="group" aria-label="Instrumento"
        className="h-11 p-[3px] flex gap-0.5 rounded-[10px] border border-gray-800 bg-black/40 flex-shrink-0">
        {INSTRUMENTS.map(i => (
          <button
            key={i.key}
            onClick={() => p.onInstrumentChange(i.key)}
            aria-pressed={p.instrument === i.key}
            className={`px-3 max-[760px]:px-2 rounded-[7px] text-[13px] font-bold transition-colors focus:outline-none
              ${p.instrument === i.key ? i.on : 'text-gray-400 hover:text-gray-200'}`}
          >
            {i.label}
          </button>
        ))}
      </div>

      <div className="flex-1" />

      <button aria-label="Formato de las notas" aria-expanded={pop === 'view'} onClick={() => toggle('view')}
        className={`${PILL} min-w-[112px] max-[760px]:min-w-0 ${pop === 'view' ? 'border-amber-400 text-amber-300' : ''}`}>
        <span>{labelText}</span><Chevron />
      </button>

      <button onClick={p.onToggleAll} aria-pressed={p.showAllNotes}
        className={`h-11 px-3 max-[760px]:px-2 rounded-[10px] text-[13px] font-semibold flex-shrink-0 focus:outline-none
          ${p.showAllNotes ? 'bg-teal-600 text-white' : 'bg-gray-800 border border-gray-700 text-gray-300 hover:bg-gray-700'}`}>
        Ver todo
      </button>

      {pop && (
        <>
          <button aria-label="Cerrar menú" className="fixed inset-0 z-40 cursor-default" onClick={() => setPop(null)} />

          {pop === 'root' && (
            <div role="dialog" aria-label="Nota raíz"
              className="absolute z-50 top-[56px] left-16 p-2 rounded-xl border border-gray-700 bg-gray-900 shadow-2xl grid grid-cols-6 gap-1.5">
              {CHROMATIC_NOTES.map(n => (
                <button key={n} aria-pressed={p.root === n}
                  onClick={() => { p.onRootChange(n); setPop(null) }}
                  className={`w-11 h-11 rounded-lg text-sm font-bold focus:outline-none
                    ${p.root === n ? 'bg-amber-400 text-amber-950' : 'bg-gray-800 border border-gray-700 text-gray-200 hover:bg-gray-700'}`}>
                  {n}
                </button>
              ))}
            </div>
          )}

          {pop === 'view' && (
            <div role="dialog" aria-label="Formato de las notas"
              className="absolute z-50 top-[56px] right-3 w-[300px] p-3 rounded-xl border border-gray-700 bg-gray-900 shadow-2xl">
              <p className="text-[13px] font-extrabold text-gray-100 mb-2">Mostrar notas como</p>
              <div className="grid grid-cols-2 gap-2">
                {MODES.map(m => (
                  <button key={m.key} aria-pressed={p.labelMode === m.key}
                    onClick={() => { p.onLabelChange(m.key); setPop(null) }}
                    className={`h-12 rounded-[10px] px-3 text-left text-[13px] font-bold focus:outline-none border
                      ${p.labelMode === m.key
                        ? 'border-amber-400 bg-amber-400/15 text-amber-200'
                        : 'border-gray-700 bg-gray-800 text-gray-200 hover:bg-gray-700'}`}>
                    {m.label}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-xs leading-snug text-gray-400">
                Cif-Num: letra + intervalo. E-3 es tercera mayor; D#-b3, tercera menor.
              </p>
              <p className="text-[13px] font-extrabold text-gray-100 mt-3 mb-2">Notas a mostrar</p>
              <div role="group" aria-label="Filtro de acordes" className="flex gap-1.5">
                {FILTERS.map(f => (
                  <button key={f.key} aria-pressed={p.chordFilter === f.key}
                    onClick={() => p.onChordFilterChange(f.key)}
                    className={`flex-1 h-11 rounded-[10px] text-[13px] font-bold focus:outline-none border
                      ${p.chordFilter === f.key
                        ? 'border-teal-400 bg-teal-500/20 text-teal-200'
                        : 'border-gray-700 bg-gray-800 text-gray-300 hover:bg-gray-700'}`}>
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </header>
  )
}
