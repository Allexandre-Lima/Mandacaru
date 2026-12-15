import { useRef } from 'react'
import { HERO } from '../../data/site'
import { useLantern } from '../../hooks/useLantern'
import { useMagnetic } from '../../hooks/useMagnetic'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { gsap, MEDIA, SCRAMBLE_CHARS, SplitText, useGSAP } from '../../lib/gsap'
import { withAccent } from '../ui/Accent'
import { ArrowRight } from '../ui/Icons'
import { Stamp } from './Stamp'
import './hero.css'

/** Momento em que a luz começa a atravessar o retrato (s). */
const LIGHT_AT = 0.9

/**
 * Abertura "GSAP expressivo": uma linha do tempo só.
 * 0 s grade e bloco dourado · 0,2 s selo se decodifica · 0,35 s título letra por letra ·
 * 0,4 s retrato · 0,9 s luz · 1 s texto, botão e carimbo.
 * Com movimento reduzido, nada se move: tudo já aparece no lugar e a luz fica no rosto.
 */
export function Hero() {
  const rootRef = useRef<HTMLElement>(null)
  const photoRef = useRef<HTMLDivElement>(null)
  const magnetRef = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  useLantern(photoRef, reduced, { delay: LIGHT_AT })
  useMagnetic(magnetRef, reduced)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add({ motion: MEDIA.motion, fine: MEDIA.finePointer }, (ctx) => {
        const { motion, fine } = ctx.conditions as { motion: boolean; fine: boolean }
        if (!motion) return
        const q = gsap.utils.selector(rootRef)
        const photo = photoRef.current

        // Carimbo: rotação contínua (fora da abertura)
        gsap.to(q('.stamp__ring'), { rotation: 360, duration: 32, repeat: -1, ease: 'none', transformOrigin: '50% 50%' })

        // Parallax leve das camadas, só com mouse
        let onMove: ((e: PointerEvent) => void) | undefined
        if (fine) {
          const layers = (
            [
              [q('.hero__block'), 6, 3],
              [photo, -9, -5],
              [q('.stamp'), 12, 6],
            ] as const
          ).map(([el, ax, ay]) => ({
            x: gsap.quickTo(el, 'x', { duration: 1.1, ease: 'power3' }),
            y: gsap.quickTo(el, 'y', { duration: 1.1, ease: 'power3' }),
            ax,
            ay,
          }))
          onMove = (e) => {
            const px = (e.clientX / window.innerWidth - 0.5) * 2
            const py = (e.clientY / window.innerHeight - 0.5) * 2
            layers.forEach((l) => {
              l.x(px * l.ax)
              l.y(py * l.ay)
            })
          }
          window.addEventListener('pointermove', onMove, { passive: true })
        }

        const eyebrow = q('.hero__eyebrow-txt')[0]
        eyebrow.textContent = ' '
        const lines = q('.hero__line-in').map((el) => SplitText.create(el, { type: 'chars', aria: 'none' }))

        const tl = gsap.timeline({ defaults: { ease: 'expo.out' } })
        tl.from(q('.hero__grid'), { autoAlpha: 0, duration: 1.4, ease: 'power1.out' }, 0)
          .fromTo(q('.hero__block'), { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.15, ease: 'power4.inOut' }, 0.05)
          .from(q('.hero__eyebrow i'), { scale: 0, duration: 0.6, ease: 'back.out(3)' }, 0.15)
          .to(eyebrow, { duration: 1, ease: 'none', scrambleText: { text: HERO.eyebrow.toUpperCase(), chars: SCRAMBLE_CHARS, speed: 0.5, revealDelay: 0.15 } }, 0.2)
        lines.forEach((split, i) => {
          tl.from(split.chars, { yPercent: 115, rotation: 7, transformOrigin: '0% 100%', duration: 1.05, stagger: 0.022 }, 0.35 + i * 0.13)
        })
        tl.from(photo, { yPercent: 6, autoAlpha: 0, duration: 1.3 }, 0.4)
          .from(q('.hero__lead'), { y: 18, autoAlpha: 0, duration: 0.9 }, 0.85)
          .from(q('.magnet'), { scale: 0, rotation: -90, duration: 0.9, ease: 'back.out(1.8)' }, 1)
          .from(q('.hero__cta-label'), { x: -12, autoAlpha: 0, duration: 0.8 }, 1.1)
          .from(q('.stamp'), { scale: 0.55, rotation: -60, autoAlpha: 0, duration: 1.2, ease: 'back.out(1.5)' }, 1.05)
          .from(q('.hero__side'), { y: 18, autoAlpha: 0, duration: 0.9 }, 1.1)
          .from(q('.hero__side-line'), { scaleY: 0, transformOrigin: '50% 0%', duration: 1.2, ease: 'power3.inOut' }, 1.25)

        return () => {
          if (onMove) window.removeEventListener('pointermove', onMove)
          eyebrow.textContent = HERO.eyebrow.toUpperCase()
        }
      })
      return () => mm.revert()
    },
    { scope: rootRef },
  )

  return (
    <section id="inicio" ref={rootRef} className="hero" aria-label="Apresentação">
      <div className="hero__grid" aria-hidden="true" />

      <div className="hero__inner container">
        <div className="hero__copy">
          <p className="hero__eyebrow">
            <i aria-hidden="true" />
            <span className="hero__eyebrow-txt">{HERO.eyebrow.toUpperCase()}</span>
          </p>

          <h1 className="hero__title display">
            <span className="sr-only">Mandacaru: {HERO.title.join(' ')}</span>
            {HERO.title.map((line) => (
              <span key={line} className="hero__line" aria-hidden="true">
                <span className="hero__line-in">{withAccent(line, HERO.accent)}</span>
              </span>
            ))}
          </h1>

          <p className="hero__lead">{HERO.lead}</p>

          <div className="hero__cta">
            <div ref={magnetRef} className="magnet">
              <a href={HERO.cta.href} className="hero__circle" aria-label={HERO.cta.label}>
                <ArrowRight />
              </a>
            </div>
            <a href={HERO.cta.href} className="hero__cta-label">
              {HERO.cta.label}
            </a>
          </div>
        </div>

        <div className="hero__visual" data-speed="0.88">
          <div className="hero__block" />
          <div ref={photoRef} className="hero__photo">
            <img
              className="hero__img"
              src="/hero/retrato.webp"
              alt="Alexandre Lima, fundador e diretor criativo do Mandacaru"
              width="1086"
              height="1448"
              // React 18 ainda não conhece fetchPriority: o atributo vai em minúsculas, como no HTML
              {...{ fetchpriority: 'high' }}
            />
            <div className="hero__color" aria-hidden="true">
              <img src="/hero/retrato.webp" alt="" width="1086" height="1448" />
            </div>
            <span className="hero__ring" aria-hidden="true" />
          </div>
          <Stamp />
          <p className="hero__side">
            {HERO.side[0]}
            <br />
            {HERO.side[1]}
            <span className="hero__side-line" aria-hidden="true" />
          </p>
        </div>
      </div>
    </section>
  )
}
