import { memo, useMemo } from 'react'
import { scaleToneLabels } from '../../data/labels'
import type { LabelMode, NoteName, Scale } from '../../types'

interface ScaleStripProps {
  root: NoteName
  scale: Scale
  labelMode: LabelMode
  hint?: string
}

/** Franja inferior: raíz + escala y sus notas con el formato elegido. */
function ScaleStripInner({ root, scale, labelMode, hint }: ScaleStripProps) {
  const tones = useMemo(() => scaleToneLabels(root, scale, labelMode), [root, scale, labelMode])
  return (
    <div className="flex-shrink-0 h-8 mt-1.5 flex items-center gap-1.5 overflow-x-auto" data-testid="scale-strip">
      <span className="text-[13px] font-bold text-amber-400 whitespace-nowrap mr-1">
        {root} {scale.name}
      </span>
      {tones.map((t, i) => (
        <span key={i}
          className={`h-6 px-2 rounded-md flex items-center text-xs font-bold whitespace-nowrap flex-shrink-0
            ${t.isRoot ? 'bg-amber-400 text-amber-950' : 'bg-gray-800 text-gray-200'}`}>
          {t.label}
        </span>
      ))}
      <div className="flex-1" />
      {hint && <span className="text-xs text-gray-500 whitespace-nowrap hidden min-[700px]:inline">{hint}</span>}
    </div>
  )
}

export default memo(ScaleStripInner)
