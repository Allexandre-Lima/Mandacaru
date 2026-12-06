import type { RefObject } from 'react'
import { gsap, MEDIA, useGSAP } from '../lib/gsap'

/**
 * Efeito "ímã": o elemento é puxado na direção do cursor quando ele chega perto, e volta ao soltar.
 * Usa `gsap.quickTo` (um tween reaproveitado), então o custo por movimento do mouse é mínimo.
 * Desligado em telas de toque e com movimento reduzido.
 *
 * @param ref Elemento a ser atraído.
 * @param reducedMotion Resultado de useReducedMotion().
 * @param strength Fração da distância ao cursor que o elemento percorre (0–1). Padrão 0.32.
 * @param radius Alcance (px) além da borda do elemento em que o ímã age. Padrão 110.
 */
export function useMagnetic(ref: RefObject<HTMLElement>, reducedMotion: boolean, strength = 0.32, radius = 110) {
  useGSAP(
    () => {
      const el = ref.current
      if (!el || reducedMotion || !window.matchMedia(MEDIA.finePointer).matches) return
      const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3' })
      const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3' })

      const onMove = (e: PointerEvent) => {
        const r = el.getBoundingClientRect()
        // centro sem o deslocamento atual, para o ímã não "fugir" de si mesmo
        const cx = r.left + r.width / 2 - Number(gsap.getProperty(el, 'x'))
        const cy = r.top + r.height / 2 - Number(gsap.getProperty(el, 'y'))
        const dx = e.clientX - cx
        const dy = e.clientY - cy
        const near = Math.hypot(dx, dy) < radius + Math.max(r.width, r.height) / 2
        xTo(near ? dx * strength : 0)
        yTo(near ? dy * strength : 0)
      }
      window.addEventListener('pointermove', onMove, { passive: true })
      return () => window.removeEventListener('pointermove', onMove)
    },
    { dependencies: [reducedMotion, strength, radius], revertOnUpdate: true },
  )
}
