import type { NoteName, IntervalName, Scale, FretNote, ChordFilter, FingeringPreset } from '../types'
import { getFingerForInterval } from './fingerings'

// All 12 chromatic notes in ascending order
export const CHROMATIC_NOTES: NoteName[] = [
  'C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B',
]

// Fixed-do solfège names (Spanish / Latin convention)
export const NOTE_TO_SOLFEGE: Record<NoteName, string> = {
  'C':  'Do',
  'C#': 'Do#',
  'D':  'Re',
  'D#': 'Re#',
  'E':  'Mi',
  'F':  'Fa',
  'F#': 'Fa#',
  'G':  'Sol',
  'G#': 'Sol#',
  'A':  'La',
  'A#': 'La#',
  'B':  'Si',
}

// Standard 4-string bass tuning (low to high)
// index 0 = low E (displayed as string 3), index 3 = G (displayed as string 0)
export const BASS_TUNING: NoteName[] = ['E', 'A', 'D', 'G']

// Standard 6-string guitar tuning (low to high)
// index 0 = low E, index 5 = high E
export const GUITAR_TUNING: NoteName[] = ['E', 'A', 'D', 'G', 'B', 'E']

// Kept for backward compatibility
export const STANDARD_TUNING: NoteName[] = BASS_TUNING

// Interval names in semitone order (index = semitones from root)
export const ALL_INTERVALS: IntervalName[] = [
  '1', 'b2', '2', 'b3', '3', '4', '#4', '5', 'b6', '6', 'b7', '7',
]

export const DEGREE_MAP: Record<IntervalName, string> = {
  '1':  'I',
  'b2': 'bII',
  '2':  'II',
  'b3': 'bIII',
  '3':  'III',
  '4':  'IV',
  '#4': '#IV',
  '5':  'V',
  'b6': 'bVI',
  '6':  'VI',
  'b7': 'bVII',
  '7':  'VII',
}

/** Returns the note name at a given fret on a string with the specified open note. */
export function getNoteAtFret(openNote: NoteName, fret: number): NoteName {
  const idx = CHROMATIC_NOTES.indexOf(openNote)
  return CHROMATIC_NOTES[(idx + fret) % 12]
}

/** Returns the interval name between a root note and another note. */
export function getIntervalFromRoot(root: NoteName, note: NoteName): IntervalName {
  const rootIdx = CHROMATIC_NOTES.indexOf(root)
  const noteIdx = CHROMATIC_NOTES.indexOf(note)
  const semitones = (noteIdx - rootIdx + 12) % 12
  return ALL_INTERVALS[semitones]
}

/** Returns the Roman numeral degree string for an interval. */
export function getDegreeFromInterval(interval: IntervalName): string {
  return DEGREE_MAP[interval]
}

/** Checks if an interval matches the chord filter. */
export function matchesChordFilter(interval: IntervalName, filter: ChordFilter): boolean {
  if (filter === 'all') return true

  // Triads: root (1), third (b3, 3), fifth (b5/#4, 5)
  const triadIntervals: Set<IntervalName> = new Set(['1', 'b3', '3', '#4', '5'])

  // Sevenths: triads + sevenths (b7, 7)
  const seventhIntervals: Set<IntervalName> = new Set([...triadIntervals, 'b7', '7'])

  switch (filter) {
    case 'triads':   return triadIntervals.has(interval)
    case 'sevenths': return seventhIntervals.has(interval)
    default:         return true
  }
}

/**
 * Computes all fretboard positions that belong to the given scale.
 * Optionally filters by chord type (triads, sevenths).
 * Uses fingering preset to determine finger for each interval.
 * Pure function — safe to memoize.
 */
export function computeFretboard(
  root: NoteName,
  scale: Scale,
  frets: number,
  chordFilter: ChordFilter = 'all',
  fingeringPreset?: FingeringPreset,
  tuning: NoteName[] = BASS_TUNING,
): FretNote[] {
  const notes: FretNote[] = []

  for (let tuningIdx = 0; tuningIdx < tuning.length; tuningIdx++) {
    // Map from tuning index to display string number:
    // tuningIdx 0 (low E) → highest display string
    // tuningIdx n (high) → string 0 (top of display)
    const stringNum = (tuning.length - 1) - tuningIdx
    const openNote = tuning[tuningIdx]

    for (let fret = 0; fret <= frets; fret++) {
      const note = getNoteAtFret(openNote, fret)
      const interval = getIntervalFromRoot(root, note)

      if (scale.intervals.includes(interval) && matchesChordFilter(interval, chordFilter)) {
        // Open strings (fret 0) always use finger 0, regardless of preset
        let finger: number
        if (fret === 0) {
          finger = 0
        } else if (fingeringPreset) {
          const presetFinger = getFingerForInterval(fingeringPreset, interval)
          // Use preset finger only if it's defined (non-zero or explicitly mapped)
          if (presetFinger !== 0) {
            finger = presetFinger
          } else if (interval in fingeringPreset.fingerMap) {
            // Interval is in preset but mapped to 0 (no finger) — keep as 0
            finger = 0
          } else {
            // Interval not in preset — fall back to fret-based calculation
            finger = ((fret - 1) % 4) + 1
          }
        } else {
          // No preset — use fret-based calculation
          finger = ((fret - 1) % 4) + 1
        }

        notes.push({
          string: stringNum,
          fret,
          note,
          interval,
          degree: getDegreeFromInterval(interval),
          finger,
          isRoot: interval === '1',
        })
      }
    }
  }

  return notes
}

// ─────────────────────────────────────────────────────────────────────────────
// Grafía de las notas
// Internamente todo se normaliza a sostenidos (CHROMATIC_NOTES). Estas tablas
// solo cambian cómo se MUESTRA una nota, para que en tonalidades de bemoles se
// lea "Ab" y no "G#", que es como las escriben los músicos.
// ─────────────────────────────────────────────────────────────────────────────

export const SHARP_SPELLING = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
export const FLAT_SPELLING  = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']

/** Tonalidades que se escriben naturalmente con bemoles: F, Bb, Eb, Ab, Db. */
export function keyPrefersFlats(rootPc: number): boolean {
  return [1, 3, 5, 8, 10].includes(((rootPc % 12) + 12) % 12)
}

/** Devuelve la grafía pedida para una nota ya normalizada a sostenidos. */
export function spellNote(note: string, useFlats: boolean): string {
  const pc = SHARP_SPELLING.indexOf(note)
  if (pc < 0) return note
  return (useFlats ? FLAT_SPELLING : SHARP_SPELLING)[pc]
}
