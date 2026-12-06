import { useRef } from 'react'
import { PROCESS } from '../../data/site'
import { gsap, MEDIA, ScrollTrigger, useGSAP } from '../../lib/gsap'
import { Reveal } from '../ui/Reveal'

/**
 * Processo "da raiz ao fruto": 4 fases com o que o cliente faz, o que recebe e o prazo típico.
 *
 * Movimento (GSAP ScrollTrigger, com `scrub`): uma rota dourada cresce conforme a rolagem,
 * como a seiva subindo da raiz ao fruto, e cada fase "acende" quando a rota chega nela.
 * - A rota é uma barra com `transform: scale` (sem custo de layout), lida do CSS por --p (0 a 1).
 * - Sem movimento (prefers-reduced-motion) ou sem JavaScript, a rota aparece inteira e tudo aceso.
 * Desktop: rota horizontal sobre os 4 cartões. Celular: rota vertical à esquerda.
 */
export function Process() {
  const rootRef = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const root = rootRef.current
      if (!root) return
      const phases = gsap.utils.toArray<HTMLElement>('.phase', root)
      const mm = gsap.matchMedia()

      mm.add(MEDIA.motion, () => {
        root.classList.add('is-animated') // sem esta classe, o CSS mostra a rota completa
        const st = ScrollTrigger.create({
          trigger: root.querySelector('.phases'),
          start: 'top 78%',
          end: 'bottom 62%',
          scrub: 0.6,
          onUpdate: ({ progress }) => {
            root.style.setProperty('--p', progress.toFixed(4))
            // Cada fase acende quando a rota passa do seu nó (nós em 0, 1/3, 2/3 e 1 da rota)
            phases.forEach((el, i) => el.classList.toggle('is-lit', progress >= i / (phases.length - 1) - 0.02))
          },
        })
        return () => {
          st.kill()
          root.classList.remove('is-animated')
          root.style.removeProperty('--p')
          phases.forEach((el) => el.classList.remove('is-lit'))
        }
      })
      return () => mm.revert()
    },
    { scope: rootRef },
  )

  return (
    <section id="processo" ref={rootRef} className="section container process" aria-labelledby="processo-titulo">
      <Reveal className="process__head">
        <h2 id="processo-titulo" className="display section__title">
          Da raiz ao <em>fruto</em>
        </h2>
        <p>Quatro fases e até 7 dias para um site institucional, com o que você faz e o que recebe em cada uma. Sem surpresa no meio do caminho.</p>
      </Reveal>

      <div className="phases">
        <div className="phases__route" aria-hidden="true">
          <i />
        </div>
        <ol className="phases__list">
          {PROCESS.map((p, i) => (
            <li key={p.title} className="phase">
              <span className="phase__node" aria-hidden="true" />
              <span className="phase__tree">
                {String(i + 1).padStart(2, '0')} · {p.tree}
              </span>
              <h3 className="display">{p.title}</h3>
              <p className="phase__text">{p.text}</p>
              <dl className="phase__meta">
                <div>
                  <dt>Você</dt>
                  <dd>{p.you}</dd>
                </div>
                <div>
                  <dt>Recebe</dt>
                  <dd>{p.deliver}</dd>
                </div>
                <div>
                  <dt>Prazo típico</dt>
                  <dd>{p.time}</dd>
                </div>
              </dl>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
