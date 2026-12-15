import { useCallback, useEffect, useRef, useState, type MouseEvent, type PointerEvent } from 'react'
import { PROJECTS, PROJECT_STATUS_LABEL } from '../../data/site'
import { ArrowUpRight, ChevronLeft, ChevronRight } from '../ui/Icons'
import { glowMove } from '../ui/glow'
import { Reveal } from '../ui/Reveal'

/** Formata 1 → "01". */
const pad = (n: number) => String(n).padStart(2, '0')

/** Distância (px) que separa um clique de um arraste. Abaixo disso, o clique no cartão vale. */
const DRAG_THRESHOLD = 6
/** Espaço entre cartões (px). Manter igual ao `gap` de .rail__track no CSS. */
const CARD_GAP = 24
/** Tolerância (px) para considerar o trilho no início ou no fim. */
const EDGE_TOLERANCE = 4

/**
 * Trilho horizontal de projetos.
 *
 * - Base nativa: overflow-x com scroll-snap, então teclado, trackpad, toque e leitores de tela funcionam sem JS.
 * - Mouse: arrastar para os lados (só com ponteiro "mouse"; no toque o navegador já faz isso).
 * - Setas anterior/próximo, contador "01 / 05" (anunciado com aria-live) e barra de progresso.
 * - Após um arraste, o clique que o encerra é cancelado para não abrir um link sem querer.
 */
export function Projects() {
  const railRef = useRef<HTMLDivElement>(null)
  const drag = useRef({ active: false, moved: 0, startX: 0, startLeft: 0 })
  const [progress, setProgress] = useState(0)
  const [edge, setEdge] = useState({ start: true, end: false })
  const [dragging, setDragging] = useState(false)

  /** Recalcula progresso e se as setas devem ficar desabilitadas. */
  const update = useCallback(() => {
    const el = railRef.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    setProgress(max > 0 ? el.scrollLeft / max : 0)
    setEdge({ start: el.scrollLeft < EDGE_TOLERANCE, end: el.scrollLeft > max - EDGE_TOLERANCE })
  }, [])

  useEffect(() => {
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [update])

  /** Avança ou volta exatamente um cartão (o snap alinha o resto). */
  const scrollByCard = (dir: 1 | -1) => {
    const el = railRef.current
    const card = el?.querySelector<HTMLElement>('.pcard')
    if (!el || !card) return
    el.scrollBy({ left: dir * (card.offsetWidth + CARD_GAP), behavior: 'smooth' })
  }

  // --- Arrastar com o mouse ---------------------------------------------------
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    const el = railRef.current
    if (!el || e.pointerType !== 'mouse' || e.button !== 0) return
    drag.current = { active: true, moved: 0, startX: e.clientX, startLeft: el.scrollLeft }
  }
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    glowMove(e)
    const d = drag.current
    const el = railRef.current
    if (!d.active || !el) return
    const dx = e.clientX - d.startX
    d.moved = Math.max(d.moved, Math.abs(dx))
    if (d.moved <= DRAG_THRESHOLD) return
    if (!dragging) setDragging(true)
    el.scrollLeft = d.startLeft - dx
  }
  const endDrag = () => {
    if (!drag.current.active) return
    drag.current.active = false
    setDragging(false)
  }
  /** Na fase de captura: impede que o clique que encerra um arraste abra o link do cartão. */
  const onClickCapture = (e: MouseEvent) => {
    if (drag.current.moved > DRAG_THRESHOLD) {
      e.preventDefault()
      e.stopPropagation()
      drag.current.moved = 0
    }
  }

  const total = PROJECTS.length
  /** Setas, contador e barra só fazem sentido com mais de um projeto. */
  const hasNav = total > 1
  const current = Math.min(total, Math.round(progress * (total - 1)) + 1)

  return (
    <section id="projetos" className="section projects">
      <Reveal className="projects__head container">
        <h2 className="display section__title">
          Projetos que <em>florescem</em>
        </h2>
        {hasNav && (
          <div className="rail-ctrl">
            <span className="rail-ctrl__count" aria-live="polite">
              {pad(current)} / {pad(total)}
            </span>
            <button type="button" className="rail-ctrl__btn" onClick={() => scrollByCard(-1)} disabled={edge.start} aria-label="Projeto anterior">
              <ChevronLeft />
            </button>
            <button type="button" className="rail-ctrl__btn" onClick={() => scrollByCard(1)} disabled={edge.end} aria-label="Próximo projeto">
              <ChevronRight />
            </button>
          </div>
        )}
      </Reveal>

      <div
        ref={railRef}
        className={`rail ${dragging ? 'is-dragging' : ''}`}
        onScroll={update}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerLeave={endDrag}
        onClickCapture={onClickCapture}
        role="region"
        aria-label="Projetos em destaque (role para os lados)"
        tabIndex={0}
      >
        <ul className="rail__track">
          {PROJECTS.map((p, i) => {
            const href = p.demoUrl ?? p.repoUrl
            return (
              <li key={p.id} className="pcard" data-glow>
                <div className={`pcard__art ${p.image ? 'has-image' : ''}`}>
                  {p.image && <img className="pcard__img" src={p.image} alt={`Página inicial do site ${p.name}`} loading="lazy" decoding="async" draggable={false} />}
                  <span className="pcard__num display">{pad(i + 1)}</span>
                  <span className="pcard__status" data-status={p.status}>
                    {PROJECT_STATUS_LABEL[p.status]}
                  </span>
                </div>
                <div className="pcard__body">
                  <span className="pcard__cat">{p.category}</span>
                  <h3 className="display">{p.name}</h3>
                  <p>{p.summary}</p>
                  {p.tech && p.tech.length > 0 && (
                    <ul className="pcard__tech">
                      {p.tech.map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                  )}
                  {href && (
                    <a href={href} target="_blank" rel="noopener noreferrer" className="pcard__link">
                      Ver projeto <ArrowUpRight />
                    </a>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      </div>

      {hasNav && (
        <div className="projects__progress container" aria-hidden="true">
          <i style={{ transform: `scaleX(${Math.max(0.04, progress)})` }} />
        </div>
      )}
    </section>
  )
}
