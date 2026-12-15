import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { SERVICES, SERVICE_STATUS_LABEL } from '../../data/site'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { gsap, MEDIA, ScrollSmoother, ScrollTrigger, useGSAP } from '../../lib/gsap'
import { ArrowRight, ServiceIcon } from '../ui/Icons'
import { ServiceScene } from '../services/ServiceScene'

/** Fundo de cada painel de serviço, em ordem: alterna claro e escuro para marcar a passagem. */
const TONES = ['white', 'navy', 'white', 'vi', 'white'] as const

/** Largura mínima (px) para a travessia fixa. Abaixo disso, trilho nativo (mesmo ponto de quebra da navbar). */
const PIN_MIN_WIDTH = 901

/** Formata 1 → "01". */
const pad = (n: number) => String(n).padStart(2, '0')

/**
 * Travessia com ScrollTrigger: a seção fica fixa e a rolagem vertical empurra o trilho de serviços,
 * como navegar por um mapa. Cada painel encaixa ao parar de rolar (snap), o conteúdo entra em camadas
 * e o número grande corre em parallax. A rota embaixo acompanha o progresso.
 * Em telas pequenas ou com movimento reduzido, vira um trilho nativo com snap (sem travar a página).
 * Com movimento reduzido no sistema, nada se move sozinho, mas um botão deixa a pessoa ligar a animação só aqui.
 */
export function Services() {
  const reduced = useReducedMotion()
  const motion = useMediaQuery(MEDIA.motion)
  const wide = useMediaQuery(`(min-width: ${PIN_MIN_WIDTH}px)`)
  const [optIn, setOptIn] = useState(false)
  const animate = motion || optIn
  const pinned = wide && animate
  const sectionRef = useRef<HTMLElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const total = SERVICES.length + 1 // painel de abertura + serviços

  useGSAP(
    () => {
      const section = sectionRef.current
      const track = trackRef.current
      if (!pinned || !section || !track) return
      const q = gsap.utils.selector(section)
      const panels = q<HTMLElement>('.jpanel')
      const padLeft = () => parseFloat(getComputedStyle(track).paddingLeft) || 0
      const dist = () => Math.max(0, track.scrollWidth - window.innerWidth)
      // Pontos de encaixe: onde cada painel começa, em progresso 0..1 do trilho
      const stops = () => {
        const left = track.getBoundingClientRect().left + padLeft()
        return panels.map((p) => Math.min(1, Math.max(0, (p.getBoundingClientRect().left - left) / (dist() || 1))))
      }
      const nearest = (v: number) => {
        const pts = stops()
        return pts.reduce((best, p, i) => (Math.abs(p - v) < Math.abs(pts[best] - v) ? i : best), 0)
      }

      // Inércia visual: o trilho inclina levemente com a velocidade da rolagem e volta ao parar
      const skewTo = gsap.quickTo(track, 'skewX', { duration: 0.5, ease: 'power3' })
      const clampSkew = gsap.utils.clamp(-5, 5)
      const settle = gsap.delayedCall(0.12, () => skewTo(0)).pause()

      const fill = q('.route__fill')[0]
      const ship = q('.route__ship')[0]
      const route = q('.route')[0]
      let last = -1

      const travel = gsap.to(track, {
        x: () => -dist(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          pin: true,
          // Dentro do ScrollSmoother o conteúdo anda por transform: a fixação também precisa ser por transform
          pinType: ScrollSmoother.get() ? 'transform' : 'fixed',
          anticipatePin: 1,
          // A fixação nasce depois das outras animações (pinned começa false na hidratação):
          // prioridade alta faz o espaço extra dela ser medido antes das seções que vêm abaixo.
          refreshPriority: 1,
          start: 'top top',
          end: () => `+=${dist()}`,
          scrub: ScrollSmoother.get() ? true : 0.8, // o smoother já suaviza; sem ele, o scrub faz esse papel
          invalidateOnRefresh: true,
          snap: { snapTo: (v) => stops()[nearest(v)], inertia: false, duration: { min: 0.25, max: 0.7 }, delay: 0.08, ease: 'power2.inOut' },
          onUpdate: (self) => {
            skewTo(clampSkew(self.getVelocity() / -400))
            settle.restart(true)
            gsap.set(fill, { scaleX: self.progress })
            gsap.set(ship, { x: self.progress * route.clientWidth })
            const i = nearest(self.progress)
            if (i !== last) {
              last = i
              setActive(i)
            }
          },
        },
      })

      // Dentro de cada painel: conteúdo em camadas e número em parallax, presos à travessia
      panels.slice(1).forEach((panel) => {
        gsap.from(panel.querySelectorAll('.jpanel__head, h3, p'), {
          x: 90,
          autoAlpha: 0,
          stagger: 0.08,
          ease: 'power2.out',
          scrollTrigger: { trigger: panel, containerAnimation: travel, start: 'left 92%', end: 'left 45%', scrub: true },
        })
        gsap.fromTo(
          panel.querySelector('.jpanel__num'),
          { xPercent: 45 },
          { xPercent: -25, ease: 'none', scrollTrigger: { trigger: panel, containerAnimation: travel, start: 'left right', end: 'right left', scrub: true } },
        )
      })

      // Reordena e remede tudo: as seções abaixo (Sobre, Processo...) passam a contar com a fixação
      ScrollTrigger.sort()
      ScrollTrigger.refresh()
    },
    { scope: sectionRef, dependencies: [pinned], revertOnUpdate: true },
  )

  /** Liga ou desliga a animação e volta ao começo da seção: a fixação muda a altura da página. */
  const toggleMotion = () => {
    flushSync(() => setOptIn((v) => !v))
    const section = sectionRef.current
    if (!section) return
    const box = section.closest('.pin-spacer')
    if (box) window.scrollTo({ top: box.getBoundingClientRect().top + window.scrollY, behavior: 'instant' })
    else section.scrollIntoView({ behavior: 'instant' })
  }

  return (
    <section id="servicos" ref={sectionRef} className={`journey ${pinned ? 'journey--pinned' : 'journey--native'}`}>
      <div className="journey__sticky">
        <div className="journey__top container">
          <span className="journey__count">
            {pad(active + 1)} / {pad(total)}
          </span>
          {reduced && (
            <button type="button" className="journey__motion" onClick={toggleMotion}>
              {optIn ? 'Parar animação' : 'Ver com animação'}
            </button>
          )}
          <span className="journey__hint">{pinned ? 'Role para atravessar' : 'Deslize para os lados'} →</span>
        </div>

        <div className="journey__viewport" tabIndex={pinned ? undefined : 0} role={pinned ? undefined : 'region'} aria-label={pinned ? undefined : 'Serviços (deslize para os lados)'}>
          <div ref={trackRef} className="journey__track">
            <article className="jpanel jpanel--intro" data-tone="tq">
              <ArrowRight className="jpanel__intro-arrow" />
              <h2 className="display">Serviços</h2>
              <p>Do site ao protótipo, da automação ao jogo. Veja cada entrega acontecendo, do primeiro traço ao resultado.</p>
            </article>

            {SERVICES.map((s, i) => (
              <article key={s.id} className="jpanel jpanel--svc" data-tone={TONES[i % TONES.length]}>
                <span className="jpanel__num display" aria-hidden="true">
                  {pad(i + 1)}
                </span>
                <div className="jpanel__copy">
                  <div className="jpanel__head">
                    <span className="jpanel__icon">
                      <ServiceIcon id={s.id} />
                    </span>
                    <span className="jpanel__status" data-status={s.status}>
                      {SERVICE_STATUS_LABEL[s.status]}
                    </span>
                  </div>
                  <h3 className="display">{s.title}</h3>
                  <p>{s.text}</p>
                </div>
                <ServiceScene id={s.id} animate={animate} />
              </article>
            ))}
          </div>
        </div>

        <div className="journey__route container" aria-hidden="true">
          <div className="route">
            <i className="route__fill" />
            <b className="route__ship" />
            {Array.from({ length: total }).map((_, i) => (
              <span key={i} className={`route__stop ${i <= active ? 'is-done' : ''}`} style={{ left: `${(i / (total - 1)) * 100}%` }} />
            ))}
          </div>
          <div className="route__labels">
            <span>Início</span>
            {SERVICES.map((s) => (
              <span key={s.id}>{s.title.split(' ')[0]}</span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
