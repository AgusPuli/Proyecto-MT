import { describe, it, expect } from 'vitest'
import { getNoteLabel, getPianoLabel, scaleToneLabels } from './labels'
import { computeFretboard, BASS_TUNING } from './notes'
import { BUILT_IN_SCALES } from './scales'
import { DEFAULT_FINGERING } from './fingerings'
import type { FretNote, Scale } from '../types'

const fn = (over: Partial<FretNote>): FretNote => ({
  string: 0, fret: 0, note: 'E', interval: '3', degree: 'III', finger: 2, isRoot: false, ...over,
})
const scale = (id: string) => BUILT_IN_SCALES.find(s => s.id === id)! as Scale

describe('getNoteLabel', () => {
  it('note: letra de la nota', () => expect(getNoteLabel(fn({}), 'note')).toBe('E'))
  it('solfege: nombre en solfeo', () => expect(getNoteLabel(fn({}), 'solfege')).toBe('Mi'))
  it('interval: intervalo tal cual', () => expect(getNoteLabel(fn({ interval: 'b3' }), 'interval')).toBe('b3'))
  it('degree: grado romano', () => expect(getNoteLabel(fn({}), 'degree')).toBe('III'))
  it('finger: dedo', () => expect(getNoteLabel(fn({}), 'finger')).toBe('2'))

  describe('cifnum (letra + intervalo)', () => {
    it('tercera mayor: sin bemol', () => expect(getNoteLabel(fn({ note: 'E', interval: '3' }), 'cifnum')).toBe('E-3'))
    it('tercera menor: con b', () => expect(getNoteLabel(fn({ note: 'D#', interval: 'b3' }), 'cifnum')).toBe('D#-b3'))
    it('tónica', () => expect(getNoteLabel(fn({ note: 'C', interval: '1' }), 'cifnum')).toBe('C-1'))
    it('séptima menor', () => expect(getNoteLabel(fn({ note: 'A#', interval: 'b7' }), 'cifnum')).toBe('A#-b7'))
    it('cuarta aumentada', () => expect(getNoteLabel(fn({ note: 'F#', interval: '#4' }), 'cifnum')).toBe('F#-#4'))
  })

  it('cifnum coincide con la escala real calculada por computeFretboard (Do menor)', () => {
    const notes = computeFretboard('C', scale('natural-minor'), 12, 'all', DEFAULT_FINGERING, BASS_TUNING)
    const third = notes.find(n => n.interval === 'b3')!
    expect(third.note).toBe('D#')
    expect(getNoteLabel(third, 'cifnum')).toBe('D#-b3')
    const root = notes.find(n => n.isRoot)!
    expect(getNoteLabel(root, 'cifnum')).toBe('C-1')
  })
})

describe('getPianoLabel', () => {
  it('sin datos de escala cae a la letra', () => expect(getPianoLabel('F', undefined, 'cifnum')).toBe('F'))
  it('sin datos y solfeo: nombre en solfeo', () => expect(getPianoLabel('F', undefined, 'solfege')).toBe('Fa'))
  it('con datos usa cifnum', () => expect(getPianoLabel('E', fn({}), 'cifnum')).toBe('E-3'))
  it('con datos usa intervalo', () => expect(getPianoLabel('E', fn({}), 'interval')).toBe('3'))
  it('modo nota devuelve la letra', () => expect(getPianoLabel('E', fn({}), 'note')).toBe('E'))
})

describe('scaleToneLabels', () => {
  it('Do mayor en cifnum', () => {
    expect(scaleToneLabels('C', scale('major'), 'cifnum').map(t => t.label))
      .toEqual(['C-1', 'D-2', 'E-3', 'F-4', 'G-5', 'A-6', 'B-7'])
  })
  it('La menor pentatónica en notas', () => {
    expect(scaleToneLabels('A', scale('minor-pentatonic'), 'note').map(t => t.label))
      .toEqual(['A', 'C', 'D', 'E', 'G'])
  })
  it('marca solo la tónica como raíz', () => {
    const t = scaleToneLabels('D', scale('dorian'), 'note')
    expect(t.filter(x => x.isRoot)).toHaveLength(1)
    expect(t[0].isRoot).toBe(true)
  })
  it('el modo "finger" cae a la letra', () => {
    expect(scaleToneLabels('C', scale('major'), 'finger')[0].label).toBe('C')
  })
  it('terceras menores salen con b en cifnum', () => {
    expect(scaleToneLabels('A', scale('natural-minor'), 'cifnum')[2].label).toBe('C-b3')
  })
})
