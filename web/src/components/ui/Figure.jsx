import { useEffect, useRef } from 'react'
import * as figures from '../../lib/figures'
import { mountFigure } from '../../lib/mountFigure'

export default function Figure({ name, label }) {
  const ref = useRef(null)
  useEffect(() => mountFigure(ref.current, figures[name]).stop, [name])
  return <canvas ref={ref} className="figure" role="img" aria-label={label} />
}
