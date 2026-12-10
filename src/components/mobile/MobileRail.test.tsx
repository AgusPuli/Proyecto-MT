import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import MobileRail from './MobileRail'

describe('MobileRail', () => {
  it('muestra las 5 secciones', () => {
    render(<MobileRail active={null} onSelect={() => {}} />)
    for (const n of ['Escalas', 'Acordes', 'Teoría', 'Canciones', 'Práctica']) {
      expect(screen.getByRole('button', { name: n })).toBeTruthy()
    }
  })
  it('oculta las secciones indicadas', () => {
    render(<MobileRail active={null} hidden={['chords', 'songs']} onSelect={() => {}} />)
    expect(screen.queryByRole('button', { name: 'Acordes' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Canciones' })).toBeNull()
    expect(screen.getAllByRole('button')).toHaveLength(3)
  })
  it('marca la sección activa con aria-pressed', () => {
    render(<MobileRail active="theory" onSelect={() => {}} />)
    expect(screen.getByRole('button', { name: 'Teoría' }).getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByRole('button', { name: 'Escalas' }).getAttribute('aria-pressed')).toBe('false')
  })
  it('avisa qué sección se tocó', () => {
    const onSelect = vi.fn()
    render(<MobileRail active={null} onSelect={onSelect} />)
    fireEvent.click(screen.getByRole('button', { name: 'Práctica' }))
    expect(onSelect.mock.calls[0][0]).toBe('practice')
  })
  it('los botones miden al menos 44px de alto (h-14 = 56px)', () => {
    render(<MobileRail active={null} onSelect={() => {}} />)
    screen.getAllByRole('button').forEach(b => expect(b.className).toContain('h-14'))
  })
})
