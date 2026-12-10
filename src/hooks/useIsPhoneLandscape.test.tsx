import { describe, it, expect } from 'vitest'
import { renderHook } from '@testing-library/react'
import { useIsPhoneLandscape, PHONE_LANDSCAPE_QUERY } from './useIsMobile'
import { mockMatchMedia } from '../test/setup'

describe('useIsPhoneLandscape', () => {
  it('true cuando se cumple la consulta apaisado + poca altura', () => {
    mockMatchMedia(q => q === PHONE_LANDSCAPE_QUERY)
    expect(renderHook(() => useIsPhoneLandscape()).result.current).toBe(true)
  })
  it('false en escritorio / portrait', () => {
    mockMatchMedia(false)
    expect(renderHook(() => useIsPhoneLandscape()).result.current).toBe(false)
  })
  it('la consulta limita la altura y exige horizontal', () => {
    expect(PHONE_LANDSCAPE_QUERY).toContain('orientation: landscape')
    expect(PHONE_LANDSCAPE_QUERY).toContain('max-height')
  })
})
