import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import ScaleStrip from './ScaleStrip'
import { BUILT_IN_SCALES } from '../../data/scales'

const major = BUILT_IN_SCALES.find(s => s.id === 'major')!

describe('ScaleStrip', () => {
  it('muestra raíz, nombre de escala y sus notas', () => {
    render(<ScaleStrip root="C" scale={major} labelMode="note" />)
    const strip = screen.getByTestId('scale-strip')
    expect(strip.textContent).toContain('C ' + major.name)
    expect(strip.textContent).toContain('CDEFGAB')
  })
  it('usa el formato Cif-Num', () => {
    render(<ScaleStrip root="C" scale={major} labelMode="cifnum" />)
    expect(screen.getByText('E-3')).toBeTruthy()
    expect(screen.getByText('B-7')).toBeTruthy()
  })
  it('muestra la pista si se la pasan', () => {
    render(<ScaleStrip root="C" scale={major} labelMode="note" hint="Tocá un traste" />)
    expect(screen.getByText('Tocá un traste')).toBeTruthy()
  })
})
