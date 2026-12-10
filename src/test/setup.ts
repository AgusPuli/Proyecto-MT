import { afterEach, vi } from 'vitest'
import { cleanup } from '@testing-library/react'

afterEach(() => cleanup())

/** matchMedia falso: `matches` decide si la consulta se cumple. */
export function mockMatchMedia(matches: boolean | ((query: string) => boolean)) {
  const fn = typeof matches === 'function' ? matches : () => matches
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: fn(query),
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }))
}

mockMatchMedia(false)

// jsdom no trae ResizeObserver (lo usa el piano).
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
if (!('ResizeObserver' in globalThis)) {
  ;(globalThis as unknown as { ResizeObserver: unknown }).ResizeObserver = ResizeObserverStub
}
