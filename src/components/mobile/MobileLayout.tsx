import { useCallback, useState, type MouseEvent } from 'react'
import Fretboard from '../Fretboard'
import Piano from '../Piano'
import ScaleLibrary from '../ScaleLibrary'
import CustomScaleBuilder from '../CustomScaleBuilder'
import CircleOfFifths from '../CircleOfFifths'
import MobileTopBar from './MobileTopBar'
import MobileRail, { type RailKey } from './MobileRail'
import MobileDrawer from './MobileDrawer'
import ScaleStrip from './ScaleStrip'
import type {
  ChordFilter, FretNote, InstrumentType, LabelMode, NoteName, Scale,
} from '../../types'

interface MobileLayoutProps {
  root: NoteName
  onRootChange: (note: NoteName) => void
  selectedScale: Scale
  onScaleChange: (scale: Scale) => void
  allScales: Scale[]
  onSaveScale: (scale: Scale) => void
  onDeleteScale: (id: string) => void
  labelMode: LabelMode
  onLabelChange: (mode: LabelMode) => void
  chordFilter: ChordFilter
  onChordFilterChange: (f: ChordFilter) => void
  showAllNotes: boolean
  onToggleAll: () => void
  instrument: InstrumentType
  onInstrumentChange: (inst: InstrumentType) => void
  fretboardNotes: FretNote[]
  totalFrets: number
  tuning: NoteName[]
  isStandardTuning: boolean
  onStringTuningChange: (stringIdx: number, note: NoteName) => void
  onResetTuning: () => void
  syncCircle: boolean
  onSyncChange: (sync: boolean) => void
  onOpenChords: () => void
  onOpenPractice: () => void
  onOpenSongs: (origin: { x: number; y: number }) => void
  /** En la app nativa no hay creador de canciones. */
  songsAvailable: boolean
}

type Panel = 'scales' | 'theory' | null

/**
 * Layout para celular en horizontal: barra superior compacta, riel lateral
 * con las secciones y el diapasón ocupando todo el ancho. Los paneles (escalas,
 * teoría) se abren como cajones por encima del diapasón.
 */
export default function MobileLayout(p: MobileLayoutProps) {
  const [panel, setPanel] = useState<Panel>(null)
  const closePanel = useCallback(() => setPanel(null), [])

  const handleRail = (key: RailKey, e: MouseEvent<HTMLButtonElement>) => {
    switch (key) {
      case 'scales': setPanel(cur => (cur === 'scales' ? null : 'scales')); break
      case 'theory': setPanel(cur => (cur === 'theory' ? null : 'theory')); break
      case 'chords': setPanel(null); p.onOpenChords(); break
      case 'practice': setPanel(null); p.onOpenPractice(); break
      case 'songs': {
        const r = e.currentTarget.getBoundingClientRect()
        setPanel(null)
        p.onOpenSongs({ x: r.left + r.width / 2, y: r.top + r.height / 2 })
        break
      }
    }
  }

  const hidden: RailKey[] = []
  if (p.instrument === 'bass') hidden.push('chords')
  if (!p.songsAvailable) hidden.push('songs')

  return (
    <div className="flex flex-col bg-gray-950 text-white overflow-hidden" style={{ height: '100dvh' }}
      data-testid="mobile-layout">
      <MobileTopBar
        root={p.root}
        onRootChange={p.onRootChange}
        scaleName={p.selectedScale.name}
        onOpenScales={() => setPanel('scales')}
        instrument={p.instrument}
        onInstrumentChange={p.onInstrumentChange}
        labelMode={p.labelMode}
        onLabelChange={p.onLabelChange}
        chordFilter={p.chordFilter}
        onChordFilterChange={p.onChordFilterChange}
        showAllNotes={p.showAllNotes}
        onToggleAll={p.onToggleAll}
      />

      <div className="relative flex flex-1 min-h-0">
        <MobileRail active={panel} hidden={hidden} onSelect={handleRail} />

        <main className="flex-1 min-w-0 flex flex-col px-3 pt-2 pb-1.5">
          <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden">
            {p.instrument === 'piano' ? (
              <Piano
                notes={p.fretboardNotes}
                labelMode={p.labelMode}
                onNoteClick={p.onRootChange}
                initialOctaves={2}
              />
            ) : (
              <Fretboard
                key={p.instrument}
                notes={p.fretboardNotes}
                labelMode={p.labelMode}
                totalFrets={p.totalFrets}
                instrument={p.instrument}
                tuning={p.tuning}
                isStandardTuning={p.isStandardTuning}
                root={p.root}
                scale={p.selectedScale}
                onFretClick={(_s, _f, note) => p.onRootChange(note)}
                onStringTuningChange={p.onStringTuningChange}
                onResetTuning={p.onResetTuning}
                initialZoom={p.instrument === 'guitar' ? 0.52 : 0.7}
                hideScaleInfo
              />
            )}
          </div>
          <ScaleStrip
            root={p.root}
            scale={p.selectedScale}
            labelMode={p.labelMode}
            hint={p.instrument === 'piano' ? 'Tocá una tecla para cambiar la raíz' : 'Tocá un traste para cambiar la raíz'}
          />
        </main>

        <MobileDrawer open={panel === 'scales'} title="Escalas" onClose={closePanel}>
          <div className="p-3 space-y-6">
            <ScaleLibrary
              scales={p.allScales}
              activeScaleId={p.selectedScale.id}
              onSelect={s => { p.onScaleChange(s); closePanel() }}
              onDelete={p.onDeleteScale}
            />
            <div className="border-t border-gray-800 pt-4">
              <CustomScaleBuilder onSave={s => { p.onSaveScale(s); closePanel() }} />
            </div>
          </div>
        </MobileDrawer>

        <MobileDrawer open={panel === 'theory'} title="Teoría — círculo de quintas" onClose={closePanel} width="100%">
          <div className="p-3">
            <CircleOfFifths
              root={p.root}
              selectedScale={p.selectedScale}
              onRootChange={p.onRootChange}
              onScaleChange={p.onScaleChange}
              synchronized={p.syncCircle}
              onSyncChange={p.onSyncChange}
            />
          </div>
        </MobileDrawer>
      </div>
    </div>
  )
}
