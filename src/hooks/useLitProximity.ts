import { useEffect, type RefObject } from 'react'

/** Raio de alcance da luz (px). Dentro de 30% dele o ícone fica 100% aceso. */
const RADIUS = 200
/** Duração (ms) da varredura automática que acende tudo uma vez ao entrar na tela. */
const SWEEP_MS = 3400
/** Atraso (ms) antes da varredura começar. */
const SWEEP_DELAY_MS = 500
/** Fração da distância percorrida por quadro: quanto menor, mais "pesada" a luz. */
const FOLLOW = 0.12

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
/** easeInOutCubic: a varredura acelera e desacelera suavemente. */
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

/**
 * Lanterna da seção Habilidades.
 *
 * Cada elemento `[data-stop]` dentro de `ref` recebe `--lit` (0 a 1) conforme a proximidade do cursor
 * suavizado; o CSS usa esse valor para passar da silhueta ao ícone colorido. A seção recebe `--gx`/`--gy`
 * (posição da luz) para o brilho de fundo.
 *
 * - Ao entrar na tela, uma varredura automática acende tudo uma vez (mostra que há algo a descobrir).
 * - O laço de requestAnimationFrame só roda com a seção visível e a aba ativa (economia de bateria).
 * - Toque e movimento reduzido: tudo aceso, sem laço.
 *
 * @param ref Seção que contém os elementos `[data-stop]`.
 * @param reducedMotion Resultado de useReducedMotion().
 */
export function useLitProximity(ref: RefObject<HTMLElement>, reducedMotion: boolean) {
  useEffect(() => {
    const root = ref.current
    if (!root) return
    const stops = Array.from(root.querySelectorAll<HTMLElement>('[data-stop]'))
    const coarse = window.matchMedia('(hover: none)').matches
    if (coarse || reducedMotion) {
      stops.forEach((s) => s.style.setProperty('--lit', '1'))
      return
    }

    // Posição suavizada (x, y) e alvo (tx, ty). -9999 = "ainda sem posição".
    let x = -9999
    let y = -9999
    let tx = -9999
    let ty = -9999
    let touched = false
    let raf = 0
    let inView = false
    let sweepStart = 0
    let swept = false

    const onMove = (e: PointerEvent) => {
      tx = e.clientX
      ty = e.clientY
      touched = true
    }

    const tick = (now: number) => {
      const r = root.getBoundingClientRect()
      if (!touched && !swept && sweepStart) {
        const k = clamp01((now - sweepStart) / SWEEP_MS)
        const e = easeInOutCubic(k)
        tx = r.left + r.width * (0.05 + 0.9 * e)
        ty = Math.max(0, r.top) + Math.min(window.innerHeight, r.height) * (0.2 + 0.6 * e)
        if (k >= 1) swept = true
      }
      if (x < -9000) {
        x = tx
        y = ty
      }
      x += (tx - x) * FOLLOW
      y += (ty - y) * FOLLOW
      root.style.setProperty('--gx', `${(x - r.left).toFixed(1)}px`)
      root.style.setProperty('--gy', `${(y - r.top).toFixed(1)}px`)
      for (const s of stops) {
        const b = s.getBoundingClientRect()
        const d = Math.hypot(b.left + b.width / 2 - x, b.top + b.height / 2 - y)
        s.style.setProperty('--lit', clamp01(1 - (d - RADIUS * 0.3) / (RADIUS * 0.7)).toFixed(3))
      }
      raf = requestAnimationFrame(tick)
    }

    const start = () => {
      if (!raf && inView && !document.hidden) raf = requestAnimationFrame(tick)
    }
    const stop = () => {
      if (raf) cancelAnimationFrame(raf)
      raf = 0
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting
        if (inView) {
          if (!sweepStart) sweepStart = performance.now() + SWEEP_DELAY_MS
          start()
        } else stop()
      },
      { threshold: 0.12 },
    )
    io.observe(root)
    const onVis = () => (document.hidden ? stop() : start())
    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('visibilitychange', onVis)
    return () => {
      stop()
      io.disconnect()
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [ref, reducedMotion])
}
