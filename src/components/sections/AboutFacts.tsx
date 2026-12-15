import { useRef } from 'react'
import { ABOUT } from '../../data/site'
import type { Fact } from '../../data/types'
import { gsap, MEDIA, SCRAMBLE_CHARS, ScrollTrigger, useGSAP } from '../../lib/gsap'

/** Ícones de traço de cada parte do mandacaru (24×24, desenhados com stroke para o efeito de "traçar"). */
const GLYPHS: Record<Fact['glyph'], string> = {
  roots: 'M12 3v8 M12 11c0 4-4 5-7 9 M12 11c0 4 4 5 7 9 M12 11v10 M8.5 16.5l-3 1 M15.5 16.5l3 1',
  trunk: 'M9 21V7a3 3 0 0 1 6 0v14 M12 6v15 M9 11l-2-1 M15 11l2-1 M9 16l-2-1 M15 16l2-1 M6 21h12',
  branches: 'M12 21v-8 M12 13c-3 0-6-2-6-6c2 0 4 1 6 3c2-2 4-3 6-3c0 4-3 6-6 6 M12 10V4 M9.5 6.5L12 4l2.5 2.5',
  fruit: 'M12 9a6 6 0 1 1 0 12a6 6 0 1 1 0-12 M12 9V4 M12 6c1.6-2 3.6-2.4 5-1.6 M9 15a3 3 0 0 1 3-3',
}

/**
 * Faixa de fatos: os fatos do Sobre lidos como partes do mandacaru
 * (Raiz, Caule, Flor, Fruto), na mesma ordem das fases do Processo.
 *
 * Movimento (GSAP):
 * - Uma linha dourada (a seiva) atravessa a faixa conforme a rolagem (`scrub`), e cada célula
 *   "acende" quando a seiva chega no seu nó: o ícone se desenha e a palavra se decodifica (ScrambleText).
 * - Com mouse, um brilho dourado segue o cursor sobre a faixa (gsap.quickTo em variáveis CSS).
 * - Movimento reduzido ou sem JavaScript: tudo aceso e estático (o CSS só esconde com `.is-animated`).
 */
export function AboutFacts() {
  const rootRef = useRef<HTMLDivElement>(null)

  useGSAP(
    (_ctx, contextSafe) => {
      const root = rootRef.current
      if (!root) return
      const cells = gsap.utils.toArray<HTMLElement>('.facts__cell', root)
      const mm = gsap.matchMedia()

      mm.add(MEDIA.motion, () => {
        root.classList.add('is-animated')
        const lit = new Set<number>()

        const light = (i: number) => {
          if (lit.has(i)) return
          lit.add(i)
          const cell = cells[i]
          cell.classList.add('is-lit')
          const word = cell.querySelector<HTMLElement>('.facts__big')
          if (word) {
            gsap.to(word, {
              duration: 0.9,
              ease: 'none',
              scrambleText: { text: word.dataset.text ?? '', chars: SCRAMBLE_CHARS, speed: 0.6, revealDelay: 0.15 },
            })
          }
        }

        const st = ScrollTrigger.create({
          trigger: root,
          start: 'top 88%',
          end: 'bottom 55%',
          scrub: 0.5,
          onUpdate: ({ progress }) => {
            root.style.setProperty('--p', progress.toFixed(4))
            // Nó de cada célula fica no início dela: 0, 1/4, 2/4, 3/4 da faixa
            cells.forEach((_, i) => progress >= i / cells.length + 0.02 && light(i))
          },
        })

        return () => {
          st.kill()
          root.classList.remove('is-animated')
          root.style.removeProperty('--p')
          cells.forEach((c) => c.classList.remove('is-lit'))
        }
      })

      // Brilho que segue o cursor (só mouse/trackpad)
      mm.add(`${MEDIA.motion} and ${MEDIA.finePointer}`, () => {
        const toX = gsap.quickTo(root, '--gx', { duration: 0.5, ease: 'power3' })
        const toY = gsap.quickTo(root, '--gy', { duration: 0.5, ease: 'power3' })
        const move = contextSafe!((e: PointerEvent) => {
          const r = root.getBoundingClientRect()
          toX(e.clientX - r.left)
          toY(e.clientY - r.top)
        })
        root.addEventListener('pointermove', move)
        return () => root.removeEventListener('pointermove', move)
      })

      return () => mm.revert()
    },
    { scope: rootRef },
  )

  return (
    <div ref={rootRef} className="facts">
      <div className="facts__glow" aria-hidden="true" />
      <div className="facts__sap" aria-hidden="true" />
      <ul className="facts__list" aria-label="O Mandacaru em poucas palavras">
        {ABOUT.facts.map((f, i) => (
          <li key={f.big} className="facts__cell">
            <span className="facts__node" aria-hidden="true" />
            <span className="facts__tree">
              <i>{String(i + 1).padStart(2, '0')}</i> {f.tree}
            </span>
            <svg className="facts__glyph" viewBox="0 0 24 24" aria-hidden="true">
              <path d={GLYPHS[f.glyph]} pathLength={1} />
            </svg>
            <b className="display facts__big" data-text={f.big}>
              {f.big}
            </b>
            <span className="facts__small">{f.small}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
