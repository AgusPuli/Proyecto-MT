import { ALL_INTERVALS, DEGREE_MAP, NOTE_TO_SOLFEGE, getNoteAtFret } from './notes'
import type { FretNote, LabelMode, NoteName, Scale } from '../types'

/** Etiqueta que se dibuja dentro de una nota según el modo elegido. */
export function getNoteLabel(note: FretNote, mode: LabelMode): string {
  switch (mode) {
    case 'note':     return note.note
    case 'solfege':  return NOTE_TO_SOLFEGE[note.note]
    case 'cifnum':   return `${note.note}-${note.interval}`
    case 'interval': return note.interval
    case 'degree':   return note.degree
    case 'finger':   return String(note.finger)
  }
}

/**
 * Igual que getNoteLabel pero para el piano, donde una tecla puede no estar
 * en la escala (sin datos de intervalo): ahí cae a la letra o al solfeo.
 */
export function getPianoLabel(note: NoteName, data: FretNote | undefined, mode: LabelMode): string {
  if (!data) return mode === 'solfege' ? NOTE_TO_SOLFEGE[note] : note
  switch (mode) {
    case 'solfege':
    case 'cifnum':
    case 'interval':
    case 'degree':
      return getNoteLabel(data, mode)
    default:
      return note
  }
}

export interface ScaleTone { label: string; isRoot: boolean }

/** Notas de la escala (de la raíz hacia arriba) con la etiqueta del modo elegido. */
export function scaleToneLabels(root: NoteName, scale: Scale, mode: LabelMode): ScaleTone[] {
  // 'finger' no tiene sentido fuera del diapasón: cae a la letra de la nota.
  const m: LabelMode = mode === 'finger' ? 'note' : mode
  return scale.intervals.map(interval => {
    const note = getNoteAtFret(root, ALL_INTERVALS.indexOf(interval))
    const data: FretNote = {
      string: 0, fret: 0, note, interval,
      degree: DEGREE_MAP[interval], finger: 0, isRoot: interval === '1',
    }
    return { label: getNoteLabel(data, m), isRoot: interval === '1' }
  })
}
