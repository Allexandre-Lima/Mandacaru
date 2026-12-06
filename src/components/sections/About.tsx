import { Fragment, useRef, type ReactNode } from 'react'
import { ABOUT } from '../../data/site'
import { gsap, MEDIA, SCRAMBLE_CHARS, SplitText, useGSAP } from '../../lib/gsap'
import { AboutFacts } from './AboutFacts'

/**
 * Destaca, dentro de um parágrafo, os trechos de ABOUT.highlights com <mark> (sublinhado dourado).
 * @param text Parágrafo original.
 */
function highlight(text: string): ReactNode {
  const hits = ABOUT.highlights.filter((h) => text.includes(h))
  if (!hits.length) return text
  const re = new RegExp(`(${hits.map((h) => h.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`)
  return text.split(re).map((part, i) =>
    hits.includes(part) ? (
      <mark key={i} className="about__mark">
        {part}
      </mark>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  )
}

/**
 * Sobre (formato "manifesto + fatos"), coreografado com GSAP.
 *
 * 1. Título-manifesto: letras sobem por trás de uma máscara (SplitText).
 * 2. Retrato: abre como uma cortina (clip-path), o painel dourado cresce e a foto assenta no lugar
 *    (sem parallax contínuo, para nunca cortar o rosto).
 * 3. Seiva: uma linha dourada vertical entre foto e texto cresce com a rolagem, com um ponto de luz na ponta
 *    (a mesma linguagem da faixa de fatos e do Processo).
 * 4. Texto: linhas entram por máscara; os trechos-chave ganham sublinhado dourado desenhado.
 * 5. Princípio: as palavras acendem uma a uma conforme a rolagem (leitura guiada).
 * 6. Assinatura: o nome se "decodifica" (ScrambleText), identidade de código da marca.
 * Movimento reduzido ou sem JavaScript: tudo visível e parado (o CSS nunca esconde nada sozinho).
 * Conteúdo em ABOUT (src/data/site.ts).
 */
export function About() {
  const rootRef = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const root = rootRef.current
      if (!root) return
      const q = (s: string) => gsap.utils.toArray<HTMLElement>(s, root)
      const mm = gsap.matchMedia()

      mm.add(MEDIA.motion, () => {
        const splits: SplitText[] = []

        // 1. Título: letras por máscara de linha
        const title = q('.about__title')[0]
        splits.push(
          SplitText.create(title, {
            type: 'lines,chars',
            mask: 'lines',
            autoSplit: true,
            onSplit: (self) =>
              gsap.from(self.chars, {
                yPercent: 110,
                rotate: 6,
                duration: 0.9,
                ease: 'expo.out',
                stagger: 0.025,
                scrollTrigger: { trigger: title, start: 'top 85%', once: true },
              }),
          }),
        )
        gsap.from(q('.about__label'), { autoAlpha: 0, x: -20, duration: 0.6, scrollTrigger: { trigger: title, start: 'top 88%', once: true } })

        // 2. Retrato: cortina + painel dourado + foto assentando
        const photo = q('.about__photo')[0]
        gsap
          .timeline({ scrollTrigger: { trigger: photo, start: 'top 80%', once: true } })
          .from(photo, { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.2, ease: 'expo.inOut' })
          .from(q('.about__panel'), { scaleY: 0, transformOrigin: '50% 100%', duration: 1, ease: 'expo.out' }, '-=0.5')
          .from(q('.about__photo-inner'), { scale: 1.12, transformOrigin: '50% 100%', duration: 1.6, ease: 'expo.out' }, 0.2)
          .from(q('.about__tag'), { autoAlpha: 0, y: 16, duration: 0.6 }, '-=0.8')

        // 3. Seiva: cresce com a rolagem do texto
        gsap.fromTo(
          q('.about__sap-fill'),
          { height: '0%' },
          { height: '100%', ease: 'none', scrollTrigger: { trigger: q('.about__body')[0], start: 'top 70%', end: 'bottom 60%', scrub: 0.6 } },
        )

        // 4. Parágrafos: linhas por máscara; sublinhados desenhados depois
        q('.about__para').forEach((p) => {
          splits.push(
            SplitText.create(p, {
              type: 'lines',
              mask: 'lines',
              aria: 'none', // o texto continua no <p>; sem aria-label (proibido em parágrafos)
              autoSplit: true,
              onSplit: (self) =>
                gsap.from(self.lines, {
                  yPercent: 100,
                  duration: 0.8,
                  ease: 'power3.out',
                  stagger: 0.08,
                  scrollTrigger: { trigger: p, start: 'top 85%', once: true },
                }),
            }),
          )
        })
        q('.about__mark').forEach((m) => {
          gsap.from(m, { '--u': 0, duration: 0.9, ease: 'power3.inOut', scrollTrigger: { trigger: m, start: 'top 78%', once: true }, delay: 0.5 })
        })

        // 5. Princípio: palavras acendem na rolagem
        const principle = q('.about__principle')[0]
        splits.push(
          SplitText.create(principle, {
            type: 'words',
            aria: 'none',
            autoSplit: true,
            onSplit: (self) =>
              gsap.fromTo(
                self.words,
                { opacity: 0.16 },
                { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: principle, start: 'top 82%', end: 'top 45%', scrub: true } },
              ),
          }),
        )
        gsap.fromTo(
          principle,
          { '--bar': 0 },
          { '--bar': 1, ease: 'none', scrollTrigger: { trigger: principle, start: 'top 82%', end: 'top 45%', scrub: true } },
        )

        // 6. Assinatura e formação
        const name = q('.about__sign b')[0]
        gsap.to(name, {
          duration: 1.1,
          scrambleText: { text: name.textContent ?? '', chars: SCRAMBLE_CHARS, speed: 0.5 },
          scrollTrigger: { trigger: name, start: 'top 88%', once: true },
        })
        gsap.from(q('.about__sign span'), { autoAlpha: 0, x: -12, duration: 0.6, delay: 0.5, scrollTrigger: { trigger: name, start: 'top 88%', once: true } })
        gsap.from(q('.about__edu li'), {
          autoAlpha: 0,
          y: 24,
          stagger: 0.12,
          duration: 0.7,
          ease: 'power3.out',
          scrollTrigger: { trigger: q('.about__edu')[0], start: 'top 88%', once: true },
        })

        return () => splits.forEach((s) => s.revert())
      })

      return () => mm.revert()
    },
    { scope: rootRef },
  )

  return (
    <section id="sobre" ref={rootRef} className="section container about" aria-labelledby="sobre-titulo">
      <div className="about__head">
        <span className="about__label">{ABOUT.label}</span>
        <h2 id="sobre-titulo" className="display about__title">
          {ABOUT.title.map((line, i) => (
            <span key={line} className={i === ABOUT.accentLine ? 'is-accent' : ''}>
              {line}{' '}
            </span>
          ))}
        </h2>
      </div>

      <div className="about__body">
        <figure className="about__photo">
          <span className="about__panel" aria-hidden="true" />
          <div className="about__photo-inner">
            <img src="/hero/retrato.webp" alt={`${ABOUT.signature.name}, ${ABOUT.signature.role.toLowerCase()} da Yggdrasil`} width="1086" height="1448" loading="lazy" />
          </div>
          <figcaption className="about__tag">
            <b>{ABOUT.signature.name}</b> · Curitiba, PR
          </figcaption>
        </figure>

        <div className="about__sap" aria-hidden="true">
          <span className="about__sap-fill" />
        </div>

        <div className="about__text">
          {ABOUT.paragraphs.map((p) => (
            <p key={p} className="about__para">
              {highlight(p)}
            </p>
          ))}
          <p className="about__principle">{ABOUT.principle}</p>

          <p className="about__sign">
            <b>{ABOUT.signature.name}</b>
            <span>{ABOUT.signature.role}</span>
          </p>

          <div className="about__edu">
            <h3>Formação</h3>
            <ul>
              {ABOUT.education.map((e, i) => (
                <li key={e.title}>
                  <i>{String(i + 1).padStart(2, '0')}</i>
                  <b>{e.title}</b>
                  <span>{e.place}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <AboutFacts />
    </section>
  )
}
