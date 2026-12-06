import type { PointerEvent } from 'react'

/**
 * Luz que segue o cursor dentro de elementos `[data-glow]` (eco da lanterna do hero).
 * Grava `--mx`/`--my` (px, relativos ao elemento); o CSS desenha o brilho com um radial-gradient.
 * Use como handler de `onPointerMove` no próprio elemento ou num ancestral (delegação).
 */
export function glowMove(e: PointerEvent<HTMLElement>) {
  const el = (e.target as HTMLElement).closest<HTMLElement>('[data-glow]')
  if (!el) return
  const r = el.getBoundingClientRect()
  el.style.setProperty('--mx', `${e.clientX - r.left}px`)
  el.style.setProperty('--my', `${e.clientY - r.top}px`)
}
