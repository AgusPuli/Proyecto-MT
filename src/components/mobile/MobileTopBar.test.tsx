import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import MobileTopBar from './MobileTopBar'

function setup(over: Partial<React.ComponentProps<typeof MobileTopBar>> = {}) {
  const props: React.ComponentProps<typeof MobileTopBar> = {
    root: 'A', onRootChange: vi.fn(),
    scaleName: 'Pentatónica menor', onOpenScales: vi.fn(),
    instrument: 'bass', onInstrumentChange: vi.fn(),
    labelMode: 'note', onLabelChange: vi.fn(),
    chordFilter: 'all', onChordFilterChange: vi.fn(),
    showAllNotes: false, onToggleAll: vi.fn(),
    ...over,
  }
  render(<MobileTopBar {...props} />)
  return props
}

describe('MobileTopBar', () => {
  it('muestra la raíz, la escala y el formato actual', () => {
    setup()
    expect(screen.getByRole('button', { name: 'Nota raíz' }).textContent).toContain('A')
    expect(screen.getByRole('button', { name: 'Elegir escala' }).textContent).toContain('Pentatónica menor')
    expect(screen.getByRole('button', { name: 'Formato de las notas' }).textContent).toContain('Note')
  })

  it('el botón de escala abre el panel de escalas', () => {
    const p = setup()
    fireEvent.click(screen.getByRole('button', { name: 'Elegir escala' }))
    expect(p.onOpenScales).toHaveBeenCalled()
  })

  it('cambia de instrumento', () => {
    const p = setup()
    fireEvent.click(screen.getByRole('button', { name: 'Piano' }))
    expect(p.onInstrumentChange).toHaveBeenCalledWith('piano')
  })

  it('marca el instrumento activo', () => {
    setup({ instrument: 'guitar' })
    expect(screen.getByRole('button', { name: 'Guitarra' }).getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByRole('button', { name: 'Bajo' }).getAttribute('aria-pressed')).toBe('false')
  })

  it('elige la raíz desde el menú de notas y lo cierra', () => {
    const p = setup()
    fireEvent.click(screen.getByRole('button', { name: 'Nota raíz' }))
    const menu = screen.getByRole('dialog', { name: 'Nota raíz' })
    expect(within(menu).getAllByRole('button')).toHaveLength(12)
    fireEvent.click(within(menu).getByRole('button', { name: 'D#' }))
    expect(p.onRootChange).toHaveBeenCalledWith('D#')
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  describe('selector de formato', () => {
    it('ofrece los 5 formatos, incluido Cif-Num', () => {
      setup()
      fireEvent.click(screen.getByRole('button', { name: 'Formato de las notas' }))
      const menu = screen.getByRole('dialog', { name: 'Formato de las notas' })
      for (const n of ['Note', 'Do-Re-Mi', 'Cif-Num', 'Interval', 'Degree']) {
        expect(within(menu).getByRole('button', { name: n })).toBeTruthy()
      }
    })
    it('elegir Cif-Num avisa y cierra el menú', () => {
      const p = setup()
      fireEvent.click(screen.getByRole('button', { name: 'Formato de las notas' }))
      fireEvent.click(screen.getByRole('button', { name: 'Cif-Num' }))
      expect(p.onLabelChange).toHaveBeenCalledWith('cifnum')
      expect(screen.queryByRole('dialog')).toBeNull()
    })
    it('el botón refleja el formato actual', () => {
      setup({ labelMode: 'cifnum' })
      expect(screen.getByRole('button', { name: 'Formato de las notas' }).textContent).toContain('Cif-Num')
    })
    it('cambia el filtro de notas sin cerrar el menú', () => {
      const p = setup()
      fireEvent.click(screen.getByRole('button', { name: 'Formato de las notas' }))
      fireEvent.click(screen.getByRole('button', { name: 'Tríadas' }))
      expect(p.onChordFilterChange).toHaveBeenCalledWith('triads')
      expect(screen.getByRole('dialog')).toBeTruthy()
    })
    it('Escape y el fondo cierran el menú', () => {
      setup()
      fireEvent.click(screen.getByRole('button', { name: 'Formato de las notas' }))
      fireEvent.keyDown(document, { key: 'Escape' })
      expect(screen.queryByRole('dialog')).toBeNull()
      fireEvent.click(screen.getByRole('button', { name: 'Formato de las notas' }))
      fireEvent.click(screen.getByRole('button', { name: 'Cerrar menú' }))
      expect(screen.queryByRole('dialog')).toBeNull()
    })
  })

  it('"Ver todo" alterna y refleja el estado', () => {
    const p = setup({ showAllNotes: true })
    const b = screen.getByRole('button', { name: 'Ver todo' })
    expect(b.getAttribute('aria-pressed')).toBe('true')
    fireEvent.click(b)
    expect(p.onToggleAll).toHaveBeenCalled()
  })

  it('un solo menú abierto a la vez', () => {
    setup()
    fireEvent.click(screen.getByRole('button', { name: 'Nota raíz' }))
    fireEvent.click(screen.getByRole('button', { name: 'Formato de las notas' }))
    expect(screen.getAllByRole('dialog')).toHaveLength(1)
    expect(screen.getByRole('dialog').getAttribute('aria-label')).toBe('Formato de las notas')
  })
})
