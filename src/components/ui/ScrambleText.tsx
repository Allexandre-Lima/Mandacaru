import { useEffect, useRef } from 'react'
import { SCRAMBLE_CHARS } from '../../lib/gsap'

interface ScrambleTextProps {
  /** Texto final exibido. */
  text: string
  /** Atraso inicial, em segundos. */
  delay?: number
  /** Duração da decodificação, em ms. */
  duration?: number
  /** Com movimento reduzido o texto aparece direto, sem efeito. */
  reducedMotion: boolean
}

/** Intervalo (ms) entre trocas de caracteres: ~22 trocas por segundo, legível sem piscar demais. */
const STEP_MS = 45

/**
 * Decodifica o texto da esquerda para a direita, como código sendo compilado.
 *
 * - Leve (um requestAnimationFrame, sem GSAP): pensado para legendas curtas que mudam com frequência.
 *   Para títulos animados por linha do tempo, prefira o ScrambleTextPlugin do GSAP (ver Hero).
 * - A fonte é monoespaçada, então a largura nunca muda durante o efeito (sem "pulos" de layout).
 * - Decorativo: o texto real deve existir em outro lugar para leitores de tela.
 * - Para reiniciar o efeito com outro texto, troque a `key` do componente.
 */
export function ScrambleText({ text, delay = 0, duration = 900, reducedMotion }: ScrambleTextProps) {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (reducedMotion) {
      el.textContent = text
      return
    }
    const start = performance.now() + delay * 1000
    let last = 0
    let raf = 0
    el.textContent = '\u00A0'.repeat(text.length) // reserva a largura antes de começar

    const tick = (now: number) => {
      const p = Math.min(1, Math.max(0, (now - start) / duration))
      if (p >= 1) {
        el.textContent = text
        return
      }
      if (now >= start && now - last > STEP_MS) {
        last = now
        const reveal = Math.floor(p * text.length)
        let out = ''
        for (let i = 0; i < text.length; i++) {
          const c = text[i]
          out += c === ' ' || i < reveal ? c : SCRAMBLE_CHARS[(Math.random() * SCRAMBLE_CHARS.length) | 0]
        }
        el.textContent = out
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [text, delay, duration, reducedMotion])

  return <span ref={ref}>{text}</span>
}
