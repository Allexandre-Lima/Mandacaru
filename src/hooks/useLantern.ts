import type { RefObject } from 'react'
import { gsap, useGSAP } from '../lib/gsap'

interface LanternOptions {
  /** Atraso (s) até a luz começar a atravessar a foto, para casar com a linha do tempo do hero. */
  delay?: number
}

interface Point {
  x: number
  y: number
}

/** Raio padrão da luz (px) se o CSS não definir --r no elemento. */
const DEFAULT_RADIUS = 140
/** Tempo (ms) sem toque até a luz voltar sozinha ao rosto, em telas de toque. */
const TOUCH_IDLE_MS = 3000

/**
 * Trajetória da luz na abertura: curva de Bézier quadrática que entra pelo canto inferior esquerdo,
 * abre pela direita e pousa no rosto (ponto final = posição de descanso).
 *
 * @param w Largura do retrato (px).
 * @param h Altura do retrato (px).
 * @param t Progresso de 0 a 1.
 */
function lightPath(w: number, h: number, t: number): Point {
  const p0 = { x: w * 0.05, y: h * 0.9 }
  const p1 = { x: w * 1.0, y: h * 0.5 }
  const f = { x: w * 0.56, y: h * 0.26 }
  const u = 1 - t
  return { x: u * u * p0.x + 2 * u * t * p1.x + t * t * f.x, y: u * u * p0.y + 2 * u * t * p1.y + t * t * f.y }
}

/**
 * Lanterna do retrato do hero (GSAP).
 *
 * Publica três variáveis CSS no elemento, que o CSS usa como máscara para revelar a foto colorida:
 * `--lx` e `--ly` (centro da luz, px) e `--r` (raio, px).
 *
 * - Abertura: a luz nasce pequena no canto, cresce e pousa no rosto.
 * - Depois segue o cursor com `gsap.quickTo` (um único tween reaproveitado, sem criar objetos por evento).
 * - Toque: sem interação por 3 s, a luz volta ao rosto e passeia devagar ao redor.
 * - Movimento reduzido: a luz fica no rosto e só acompanha o toque/cursor, sem trajetória.
 *
 * @param ref Elemento do retrato (precisa conter `.hero__ring`).
 * @param reducedMotion Resultado de useReducedMotion().
 * @param options Ver LanternOptions.
 */
export function useLantern(ref: RefObject<HTMLElement>, reducedMotion: boolean, { delay = 0.9 }: LanternOptions = {}) {
  useGSAP(
    (_ctx, contextSafe) => {
      const safe = contextSafe!
      const el = ref.current
      if (!el) return
      const coarse = window.matchMedia('(hover: none)').matches
      const R = parseFloat(getComputedStyle(el).getPropertyValue('--r')) || DEFAULT_RADIUS
      const L = { x: -400, y: -400, r: R }
      let following = false

      // Estado da luz (fora do DOM) + escrita das variáveis CSS a cada atualização
      const paint = () => {
        el.style.setProperty('--lx', `${L.x.toFixed(1)}px`)
        el.style.setProperty('--ly', `${L.y.toFixed(1)}px`)
        el.style.setProperty('--r', `${L.r.toFixed(1)}px`)
      }
      const follow = reducedMotion ? 0.25 : 0.7
      const xTo = gsap.quickTo(L, 'x', { duration: follow, ease: 'power3', onUpdate: paint })
      const yTo = gsap.quickTo(L, 'y', { duration: follow, ease: 'power3', onUpdate: paint })
      const face = () => lightPath(el.clientWidth, el.clientHeight, 1)

      // Passeio contínuo perto do rosto (só em toque, onde não há cursor para seguir)
      let drift: gsap.core.Timeline | null = null
      const startDrift = safe(() => {
        if (reducedMotion || !coarse) return
        const f = face()
        drift?.kill()
        drift = gsap.timeline({ repeat: -1, yoyo: true, defaults: { ease: 'sine.inOut', onUpdate: paint } })
        drift.to(L, { x: f.x + el.clientWidth * 0.14, duration: 3.2 }, 0).to(L, { y: f.y + el.clientHeight * 0.1, duration: 2.4 }, 0)
      })

      // Abertura: percorre lightPath de 0 a 1 enquanto o raio cresce de 30% a 100%
      let intro: gsap.core.Tween | null = null
      if (reducedMotion) {
        Object.assign(L, face())
        paint()
      } else {
        const p = { t: 0 }
        intro = gsap.to(p, {
          t: 1,
          duration: 2.4,
          delay,
          ease: 'power3.inOut',
          onStart: () => { gsap.to(el.querySelector('.hero__ring'), { autoAlpha: 1, duration: 0.6, ease: 'power1.out' }) },
          onUpdate: () => {
            if (following) return
            Object.assign(L, lightPath(el.clientWidth, el.clientHeight, p.t))
            L.r = R * (0.3 + 0.7 * gsap.parseEase('power2.out')(p.t))
            paint()
          },
          onComplete: startDrift,
        })
        gsap.set(el.querySelector('.hero__ring'), { autoAlpha: 0 })
      }

      // Cursor/toque assume o controle: interrompe abertura e passeio
      let idle = 0
      const onMove = safe((e: PointerEvent) => {
        following = true
        intro?.kill()
        drift?.kill()
        L.r = R
        const r = el.getBoundingClientRect()
        xTo(e.clientX - r.left)
        yTo(e.clientY - r.top)
        if (coarse) {
          window.clearTimeout(idle)
          idle = window.setTimeout(() => {
            following = false
            const f = face()
            xTo(f.x)
            yTo(f.y)
            gsap.delayedCall(0.8, startDrift)
          }, TOUCH_IDLE_MS)
        }
      })
      window.addEventListener('pointermove', onMove, { passive: true })
      window.addEventListener('pointerdown', onMove, { passive: true })
      return () => {
        window.clearTimeout(idle)
        window.removeEventListener('pointermove', onMove)
        window.removeEventListener('pointerdown', onMove)
      }
    },
    { dependencies: [reducedMotion, delay], revertOnUpdate: true },
  )
}
