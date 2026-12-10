import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import MobileDrawer from './MobileDrawer'

describe('MobileDrawer', () => {
  it('no renderiza nada si está cerrado', () => {
    render(<MobileDrawer open={false} title="Escalas" onClose={() => {}}>x</MobileDrawer>)
    expect(screen.queryByRole('dialog')).toBeNull()
  })
  it('abierto: muestra diálogo con título y contenido', () => {
    render(<MobileDrawer open title="Escalas" onClose={() => {}}><p>contenido</p></MobileDrawer>)
    expect(screen.getByRole('dialog', { name: 'Escalas' })).toBeTruthy()
    expect(screen.getByText('contenido')).toBeTruthy()
  })
  it('cierra con el botón X, con el fondo y con Escape', () => {
    const onClose = vi.fn()
    render(<MobileDrawer open title="Escalas" onClose={onClose}>x</MobileDrawer>)
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }))
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar panel' }))
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledTimes(3)
  })
  it('no escucha Escape cuando está cerrado', () => {
    const onClose = vi.fn()
    render(<MobileDrawer open={false} title="t" onClose={onClose}>x</MobileDrawer>)
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onClose).not.toHaveBeenCalled()
  })
  it('respeta el lado y el ancho', () => {
    render(<MobileDrawer open title="t" side="right" width="320px" onClose={() => {}}>x</MobileDrawer>)
    const d = screen.getByRole('dialog')
    expect(d.className).toContain('right-0')
    expect(d.style.width).toBe('320px')
  })
})
