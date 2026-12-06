import { PILLARS, TICKER } from '../../data/site'
import { PillarIcon } from '../ui/Icons'
import { glowMove } from '../ui/glow'
import { Reveal } from '../ui/Reveal'

/** Quantas cópias do descritor formam meia faixa (o bastante para cobrir telas largas). */
const TICKER_COPIES = 6

/**
 * Forja: as frentes da marca em dourado metálico sobre obsidiana e grafite,
 * com a textura de circuito da marca. O descritor corre embaixo.
 *
 * O letreiro é decorativo (aria-hidden) e roda por CSS: a faixa é duplicada e anima até -50%,
 * o que fecha o laço sem emenda visível.
 */
export function StatsBand() {
  const ticker = Array.from({ length: TICKER_COPIES }, () => TICKER)
  return (
    <section className="forge" aria-label="Frentes de atuação">
      <div className="forge__bg" aria-hidden="true" />
      <div className="forge__inner container" onPointerMove={glowMove}>
        {PILLARS.map((p, i) => (
          <Reveal key={p.big} delay={i * 0.09} className="pillar">
            <div className="pillar__cell" data-glow>
              <span className="pillar__top">
                <span className="pillar__idx">{String(i + 1).padStart(2, '0')}</span>
                <span className="pillar__icon">
                  <PillarIcon name={p.icon} />
                </span>
              </span>
              <b className="pillar__word display" data-text={p.big}>
                {p.big}
              </b>
              <span className="pillar__label">{p.text}</span>
            </div>
          </Reveal>
        ))}
      </div>
      <div className="forge__ticker" aria-hidden="true">
        <div className="forge__track">
          {[...ticker, ...ticker].map((t, i) => (
            <span key={i}>
              {t}
              <i>{'</>'}</i>
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
