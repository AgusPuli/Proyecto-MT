import { useEffect, type ReactNode } from 'react'

interface MobileDrawerProps {
  open: boolean
  title: string
  onClose: () => void
  /** Lado del que entra el panel. */
  side?: 'left' | 'right'
  /** Ancho CSS del panel (por defecto 312px; 100% lo hace ocupar todo el área). */
  width?: string
  children: ReactNode
}

/**
 * Cajón que se abre por encima del diapasón. Se posiciona de forma absoluta
 * dentro de su contenedor (el área debajo de la barra superior), así que el
 * contenedor padre tiene que ser `relative`.
 */
export default function MobileDrawer({
  open, title, onClose, side = 'left', width = '312px', children,
}: MobileDrawerProps) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="absolute inset-0 z-30" data-testid="mobile-drawer">
      <button
        aria-label="Cerrar panel"
        onClick={onClose}
        className="absolute inset-0 w-full h-full bg-black/55 cursor-default focus:outline-none"
      />
      <section
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`absolute top-0 bottom-0 amp-chassis flex flex-col max-w-full shadow-2xl
          ${side === 'left' ? 'left-0 border-r' : 'right-0 border-l'} border-gray-800`}
        style={{ width }}
      >
        <header className="flex-shrink-0 h-12 pl-4 pr-1 flex items-center justify-between border-b border-gray-800">
          <h2 className="text-[15px] font-extrabold text-gray-100">{title}</h2>
          <button
            onClick={onClose}
            aria-label="Cerrar"
            className="w-11 h-11 flex items-center justify-center text-gray-400 hover:text-gray-100 focus:outline-none"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth={2} strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </header>
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain">{children}</div>
      </section>
    </div>
  )
}
