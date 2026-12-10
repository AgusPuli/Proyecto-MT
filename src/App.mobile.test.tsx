import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import App from './App'
import { mockMatchMedia } from './test/setup'
import { PHONE_LANDSCAPE_QUERY } from './hooks/useIsMobile'

const asPhone = () => mockMatchMedia(q => q === PHONE_LANDSCAPE_QUERY)

beforeEach(() => { localStorage.clear() })

describe('App — selección de layout', () => {
  it('escritorio: no usa el layout móvil', () => {
    mockMatchMedia(false)
    render(<App />)
    expect(screen.queryByTestId('mobile-layout')).toBeNull()
  })
  it('celular horizontal: usa el layout móvil', () => {
    asPhone()
    render(<App />)
    expect(screen.getByTestId('mobile-layout')).toBeTruthy()
    expect(screen.getByRole('navigation', { name: 'Secciones' })).toBeTruthy()
  })
})

describe('App — layout móvil', () => {
  beforeEach(asPhone)

  it('arranca con raíz A y pentatónica menor', () => {
    render(<App />)
    expect(screen.getByRole('button', { name: 'Nota raíz' }).textContent).toContain('A')
    expect(screen.getByTestId('scale-strip').textContent).toContain('A')
  })

  it('el bajo no muestra "Acordes"; la guitarra y el piano sí', () => {
    render(<App />)
    expect(screen.queryByRole('button', { name: 'Acordes' })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Guitarra' }))
    expect(screen.getByRole('button', { name: 'Acordes' })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Piano' }))
    expect(screen.getByRole('button', { name: 'Acordes' })).toBeTruthy()
  })

  it('cambiar la raíz actualiza la franja de notas', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Nota raíz' }))
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'C' }))
    expect(screen.getByTestId('scale-strip').textContent).toContain('C')
    expect(screen.getByRole('button', { name: 'Nota raíz' }).textContent).toContain('C')
  })

  it('Cif-Num se aplica a la franja de notas', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Formato de las notas' }))
    fireEvent.click(screen.getByRole('button', { name: 'Cif-Num' }))
    // Pentatónica menor de La: A-1 C-b3 D-4 E-5 G-b7
    const strip = within(screen.getByTestId('scale-strip'))
    expect(strip.getByText('C-b3')).toBeTruthy()
    expect(strip.getByText('G-b7')).toBeTruthy()
  })

  it('Cif-Num se dibuja en las notas del diapasón', () => {
    const { container } = render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Formato de las notas' }))
    fireEvent.click(screen.getByRole('button', { name: 'Cif-Num' }))
    const dots = Array.from(container.querySelectorAll('.fretboard-note-dot')).map(d => d.textContent)
    expect(dots).toContain('A-1')
    expect(dots).toContain('C-b3')
  })

  it('abre y cierra el panel de escalas desde el riel', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Escalas' }))
    expect(screen.getByRole('dialog', { name: 'Escalas' })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }))
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('elegir una escala en el panel la aplica y cierra el panel', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Elegir escala' }))
    const drawer = screen.getByRole('dialog', { name: 'Escalas' })
    fireEvent.click(within(drawer).getByText('Blues Scale'))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByRole('button', { name: 'Elegir escala' }).textContent).toMatch(/blues/i)
  })

  it('el panel de teoría muestra el círculo de quintas', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Teoría' }))
    expect(screen.getByRole('dialog', { name: /Teoría/ })).toBeTruthy()
  })

  it('"Práctica" abre el modo práctica sin dejar paneles abiertos', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Escalas' }))
    fireEvent.click(screen.getByRole('button', { name: 'Práctica' }))
    expect(screen.queryByRole('dialog', { name: 'Escalas' })).toBeNull()
  })

  it('el piano usa el formato Cif-Num', () => {
    const { container } = render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Piano' }))
    fireEvent.click(screen.getByRole('button', { name: 'Formato de las notas' }))
    fireEvent.click(screen.getByRole('button', { name: 'Cif-Num' }))
    expect(container.textContent).toContain('A-1')
  })
})
