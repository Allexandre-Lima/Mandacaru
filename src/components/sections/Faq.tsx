import { FAQ } from '../../data/site'
import { Reveal } from '../ui/Reveal'

/**
 * Perguntas frequentes.
 *
 * - Usa <details>/<summary>: abre e fecha sem JavaScript, com teclado e leitor de tela.
 * - O texto das respostas fica no HTML mesmo fechado, então o Google e as IAs leem tudo.
 * - As mesmas perguntas vão no JSON-LD FAQPage e no llms.txt (scripts/prerender.mjs).
 * Conteúdo em FAQ (src/data/site.ts).
 */
export function Faq() {
  return (
    <section id="duvidas" className="section container faq" aria-labelledby="duvidas-titulo">
      <Reveal className="faq__head">
        <h2 id="duvidas-titulo" className="display section__title">
          Dúvidas <em>frequentes</em>
        </h2>
        <p>O que mais perguntam antes de começar um projeto.</p>
      </Reveal>

      <div className="faq__list">
        {FAQ.map((item, i) => (
          <Reveal key={item.q} delay={(i % 3) * 0.06}>
            <details className="faq__item">
              <summary>
                <span>{item.q}</span>
                <i aria-hidden="true" />
              </summary>
              <p>{item.a}</p>
            </details>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
