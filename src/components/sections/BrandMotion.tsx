import { useEffect, useRef, useState } from 'react'
import { whatsappLink } from '../../data/site'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import type { Service } from '../../data/types'
import { gsap, MEDIA, useGSAP } from '../../lib/gsap'
import { createSoundtrack, renderSoundtrack, SCENE_TIMES as T, type Soundtrack } from '../../lib/soundtrack'
import { ServiceIcon } from '../ui/Icons'

/**
 * Motion graphic da marca: "Da semente ao fruto" (cerca de 45 s), feito em código no lugar do vídeo.
 *
 * História (a identidade Yggdrasil, a árvore que liga mundos):
 * Semente → Raízes (entender) → Tronco (planejar; desenha o Y da marca) → Galhos (cinco mundos = serviços)
 * → Frutos (resultados) → Assinatura (logo, frase e convite para o WhatsApp).
 *
 * Como toca:
 * - Vitrine: quando a seção aparece, a animação roda em silêncio e em loop (navegadores não deixam tocar som sozinho).
 * - "Assistir com som": recomeça do início com a trilha gerada em código (src/lib/soundtrack.ts).
 *   Nesse modo o relógio da trilha comanda a animação (tl.time = trilha.time), então imagem e som nunca se separam.
 * - Movimento reduzido: mostra só a assinatura, parada; o botão ainda permite assistir por escolha.
 * Os textos ficam no HTML (legíveis por leitores de tela, Google e IAs).
 */

const W = 1600
const H = 900
const SEED = { x: 800, y: 620 }
/** Folga acima dos mundos para os selos dos frutos e as faíscas não encostarem na borda. */
const PAD_TOP = 40

const ROOTS = [
  'M800 620V680H720V740H660',
  'M800 620V700H860V770H940',
  'M800 620V760H760V830',
  'M800 620V650H620V700H560',
  'M800 620V660H980V720H1040',
  'M800 620V720H680V800H600',
  'M800 620V790H840V850',
  'M800 620V680H1000V800H1080',
]
const ROOT_ENDS = [
  [660, 740], [940, 770], [760, 830], [560, 700], [1040, 720], [600, 800], [840, 850], [1080, 800],
]
const TRUNK = [
  'M800 620V300',
  'M800 480L690 370V300',
  'M770 620V500L660 390V330',
  'M800 480L910 370V300',
  'M830 620V500L940 390V330',
]
const TIPS = [
  [800, 300], [690, 300], [660, 330], [910, 300], [940, 330],
]

const WORLDS: { id: Service['id']; label: string; fruit: string; x: number; y: number; branch: string }[] = [
  { id: 'web', label: 'Sites', fruit: 'No ar', x: 300, y: 330, branch: 'M660 330C560 330 450 330 350 330' },
  { id: 'vibe', label: 'Protótipos', fruit: 'Validado', x: 520, y: 180, branch: 'M690 300C640 262 602 226 561 209' },
  { id: 'ia', label: 'IA e automação', fruit: 'Automatizado', x: 800, y: 130, branch: 'M800 300V180' },
  { id: 'games', label: 'Jogos 2D', fruit: 'Jogável', x: 1080, y: 180, branch: 'M910 300C960 262 998 226 1039 209' },
  { id: 'design', label: 'Design', fruit: 'Marcante', x: 1300, y: 330, branch: 'M940 330C1040 330 1150 330 1250 330' },
]

const CAPTIONS = [
  { at: T.seed, kicker: 'Semente', text: 'Todo negócio começa com uma ideia.' },
  { at: T.roots, kicker: '01 · Raízes', text: 'Raiz firme: entender antes de construir.' },
  { at: T.trunk, kicker: '02 · Tronco', text: 'Tronco forte: um plano claro, passo a passo.' },
  { at: T.branches, kicker: '03 · Galhos', text: 'Galhos que conectam o seu negócio a novos mundos.' },
  { at: T.fruits, kicker: '04 · Frutos', text: 'Frutos: o seu negócio vivo no mercado digital.' },
]

type Mode = 'idle' | 'sound' | 'paused' | 'ended'

/** Monta a linha do tempo completa (46 s), a mesma para a vitrine e para o modo com som. */
function buildTimeline(root: HTMLElement) {
  const q = (s: string) => gsap.utils.toArray<Element>(s, root)
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } })
  const cam = q('.bm-cam')
  const caps = q('.bm__cap')

  // Estado inicial (posição 0 da linha do tempo, refeito a cada volta do loop)
  tl.set(cam, { scale: 2.4, svgOrigin: `${SEED.x} ${SEED.y}`, opacity: 1 }, 0)
    .set(q('.bm-root, .bm-trunk, .bm-branch'), { drawSVG: '0%' }, 0)
    .set(q('.bm-node, .bm-tip'), { scale: 0, transformOrigin: '50% 50%' }, 0)
    .set(q('.bm-world'), { opacity: 0, scale: 0.6, transformOrigin: '50% 50%' }, 0)
    .set(q('.bm-fruit, .bm-spark'), { opacity: 0, y: 14 }, 0)
    .set(q('.bm-seed'), { scale: 0, transformOrigin: '50% 50%' }, 0)
    .set(q('.bm-halo'), { opacity: 0, scale: 0.4, transformOrigin: '50% 50%' }, 0)
    .set(caps, { autoAlpha: 0, y: 18 }, 0)
    .set(q('.bm__sign > *'), { autoAlpha: 0, y: 22 }, 0)
    .set(q('.bm__sign'), { autoAlpha: 1 }, 0)
    .set(q('.bm__logo'), { clipPath: 'inset(0 100% 0 0)' }, 0)

  // Legendas: entram no tempo da cena e saem antes da próxima
  CAPTIONS.forEach((c, i) => {
    const next = i < CAPTIONS.length - 1 ? CAPTIONS[i + 1].at : T.sign
    tl.to(caps[i], { autoAlpha: 1, y: 0, duration: 0.9 }, c.at + 0.6).to(caps[i], { autoAlpha: 0, y: -14, duration: 0.5, ease: 'power2.in' }, next - 0.6)
  })

  // Semente
  tl.to(q('.bm-seed'), { scale: 1, duration: 1.2, ease: 'back.out(2.2)' }, 0.8)
    .to(q('.bm-halo'), { opacity: 1, scale: 1, duration: 2.4, ease: 'sine.out' }, 0.8)
    .to(q('.bm-halo'), { scale: 1.25, opacity: 0.6, duration: 1.2, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 2.6)

  // Raízes
  tl.to(cam, { scale: 1.45, duration: 6, ease: 'power2.inOut' }, T.roots - 0.5)
    .to(q('.bm-root'), { drawSVG: '100%', duration: 1.6, stagger: 0.75, ease: 'power2.inOut' }, T.roots + 0.3)
    .to(q('.bm-node'), { scale: 1, duration: 0.4, stagger: 0.75, ease: 'back.out(3)' }, T.roots + 1.7)

  // Tronco: o Y da marca se desenha de baixo para cima
  tl.to(cam, { scale: 1.12, duration: 6, ease: 'power2.inOut' }, T.trunk - 0.4)
    .to(q('.bm-trunk'), { drawSVG: '100%', duration: 2.4, stagger: 1.1, ease: 'power2.inOut' }, T.trunk + 0.6)
    .to(q('.bm-tip'), { scale: 1, duration: 0.4, stagger: 1.1, ease: 'back.out(3)' }, T.trunk + 2.8)

  // Galhos: cada galho alcança um mundo, que acende
  tl.to(cam, { scale: 1, duration: 4, ease: 'power2.inOut' }, T.branches - 0.5)
  const branches = q('.bm-branch')
  const worlds = q('.bm-world')
  WORLDS.forEach((_, i) => {
    const t = T.branches + 0.6 + i * 1.9
    tl.to(branches[i], { drawSVG: '100%', duration: 1.4, ease: 'power2.inOut' }, t).to(worlds[i], { opacity: 1, scale: 1, duration: 0.8, ease: 'back.out(2)' }, t + 1.4)
  })

  // Frutos: cada mundo mostra um resultado e solta faíscas
  tl.to(q('.bm-fruit'), { opacity: 1, y: 0, duration: 0.6, stagger: 0.85, ease: 'back.out(2)' }, T.fruits + 0.6)
  q('.bm-world').forEach((_, i) => {
    tl.fromTo(
      q(`.bm-spark[data-w='${i}']`),
      { opacity: 0, y: 10 },
      { opacity: 1, y: -60, duration: 1.6, stagger: 0.12, ease: 'power1.out' },
      T.fruits + 0.6 + i * 0.85,
    ).to(q(`.bm-spark[data-w='${i}']`), { opacity: 0, duration: 0.6 }, T.fruits + 1.8 + i * 0.85)
  })

  // Assinatura: a árvore recua e vira fundo; o logo se revela
  tl.to(cam, { opacity: 0.14, scale: 0.92, duration: 1.6, ease: 'power2.inOut' }, T.sign - 0.4)
    .to(q('.bm__logo'), { autoAlpha: 1, y: 0, clipPath: 'inset(0 0% 0 0)', duration: 1.4, ease: 'expo.out' }, T.sign + 0.2)
    .to(q('.bm__tagline, .bm__cta'), { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.35 }, T.sign + 1.2)
    .to({}, { duration: T.end - (T.sign + 2.5) }) // segura a assinatura até o fim (46 s)

  return tl
}

export function BrandMotion() {
  const rootRef = useRef<HTMLElement>(null)
  const tlRef = useRef<gsap.core.Timeline | null>(null)
  const soundRef = useRef<Soundtrack | null>(null)
  const [mode, setMode] = useState<Mode>('idle')
  const [muted, setMuted] = useState(false)
  // Celular: palco quadrado que enquadra a árvore e os mundos inteiros; legenda fica abaixo dele
  const narrow = useMediaQuery('(max-width: 700px)')
  const modeRef = useRef<Mode>('idle')
  modeRef.current = mode

  useGSAP(
    () => {
      const root = rootRef.current
      if (!root) return
      const tl = buildTimeline(root)
      tlRef.current = tl
      // Exportação do vídeo (scripts de renderização abrem a página com ?render): expõe a linha do tempo e a trilha
      if (new URLSearchParams(window.location.search).has('render')) {
        Object.assign(window, { __bmRender: { tl, renderSoundtrack, duration: T.end } })
      }
      const mm = gsap.matchMedia()

      // Vitrine silenciosa em loop, só enquanto a seção está na tela
      mm.add(MEDIA.motion, () => {
        tl.repeat(-1).repeatDelay(2)
        const io = new IntersectionObserver(
          ([e]) => {
            if (modeRef.current !== 'idle') return
            if (e.isIntersecting) tl.play()
            else tl.pause()
          },
          { threshold: 0.3 },
        )
        io.observe(root)
        return () => io.disconnect()
      })
      // Menos movimento: só a assinatura, parada
      mm.add(MEDIA.reduce, () => {
        tl.progress(1).pause()
      })

      return () => {
        mm.revert()
        tl.kill()
      }
    },
    { scope: rootRef },
  )

  // Modo com som: a trilha é o relógio da animação
  useEffect(() => {
    if (mode !== 'sound') return
    const tl = tlRef.current
    const sound = soundRef.current
    if (!tl || !sound) return
    const tick = () => {
      const t = sound.time()
      tl.time(Math.min(t, T.end))
      if (t >= T.end) {
        sound.stop()
        setMode('ended')
      }
    }
    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  }, [mode])

  useEffect(() => () => soundRef.current?.stop(), [])

  const playWithSound = async () => {
    const tl = tlRef.current
    if (!tl) return
    soundRef.current ??= createSoundtrack()
    soundRef.current.setMuted(muted)
    tl.pause().repeat(0).time(0)
    await soundRef.current.start(0)
    setMode('sound')
  }
  const togglePause = () => {
    const sound = soundRef.current
    if (!sound) return
    if (mode === 'sound') {
      sound.pause()
      setMode('paused')
    } else if (mode === 'paused') {
      sound.resume()
      setMode('sound')
    }
  }
  const toggleMute = () => {
    setMuted((m) => {
      soundRef.current?.setMuted(!m)
      return !m
    })
  }

  return (
    <section id="filme" ref={rootRef} className="section container bm-section" aria-labelledby="filme-titulo">
      <h2 id="filme-titulo" className="sr-only">
        Yggdrasil: da semente ao fruto
      </h2>
      <div className={`bm bm--${mode}`}>
        <svg className="bm__stage" viewBox={narrow ? '230 0 1140 910' : `0 ${-PAD_TOP} ${W} ${H + PAD_TOP}`} preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          <defs>
            <radialGradient id="bm-halo-g">
              <stop offset="0" stopColor="#e8d29a" stopOpacity=".55" />
              <stop offset=".35" stopColor="#c9a45b" stopOpacity=".22" />
              <stop offset="1" stopColor="#c9a45b" stopOpacity="0" />
            </radialGradient>
          </defs>
          <g className="bm-cam">
            <circle className="bm-halo" cx={SEED.x} cy={SEED.y} r="190" fill="url(#bm-halo-g)" />
            {ROOTS.map((d) => (
              <path key={d} className="bm-root" d={d} />
            ))}
            {ROOT_ENDS.map(([x, y]) => (
              <circle key={`${x}-${y}`} className="bm-node" cx={x} cy={y} r="5" />
            ))}
            {TRUNK.map((d) => (
              <path key={d} className="bm-trunk" d={d} />
            ))}
            {TIPS.map(([x, y]) => (
              <circle key={`${x}-${y}`} className="bm-tip" cx={x} cy={y} r="6" />
            ))}
            {WORLDS.map((w) => (
              <path key={w.id} className="bm-branch" d={w.branch} />
            ))}
            {WORLDS.map((w, i) => (
              <g key={w.id}>
                <g className="bm-world">
                  <circle className="bm-world__ring" cx={w.x} cy={w.y} r="50" />
                  <circle className="bm-world__glow" cx={w.x} cy={w.y} r="64" />
                  <g className="bm-world__icon" transform={`translate(${w.x - 21} ${w.y - 21}) scale(1.62)`}>
                    <ServiceIcon id={w.id} />
                  </g>
                  <text className="bm-world__label" x={w.x} y={w.y + 84} textAnchor="middle">
                    {w.label}
                  </text>
                </g>
                <g className="bm-fruit">
                  <rect x={w.x - 62} y={w.y - 100} width="124" height="30" rx="15" />
                  <text x={w.x} y={w.y - 80} textAnchor="middle">
                    {w.fruit}
                  </text>
                </g>
                {[-28, -10, 12, 30].map((dx, k) => (
                  <circle key={dx} className="bm-spark" data-w={i} cx={w.x + dx} cy={w.y - 50 - (k % 2) * 12} r={k % 2 ? 2.5 : 3.5} />
                ))}
              </g>
            ))}
            <circle className="bm-seed" cx={SEED.x} cy={SEED.y} r="11" />
          </g>
        </svg>

        <div className="bm__caps">
          {CAPTIONS.map((c) => (
            <p key={c.kicker} className="bm__cap">
              <small>{c.kicker}</small>
              <span>{c.text}</span>
            </p>
          ))}
        </div>

        <div className="bm__sign">
          <img className="bm__logo" src="/brand/logo-horizontal-marfim.webp" alt="Yggdrasil Digital Creative Studio" width="1200" height="332" loading="lazy" />
          <p className="bm__tagline">Do pequeno ao grande, em todo o Brasil.</p>
          <a className="bm__cta" href={whatsappLink()} target="_blank" rel="noopener noreferrer">
            Vamos criar algo único juntos
          </a>
        </div>

        <div className="bm__controls">
          {mode === 'idle' || mode === 'ended' ? (
            <button type="button" className="bm__play" onClick={playWithSound}>
              <span aria-hidden="true">▶</span> {mode === 'ended' ? 'Assistir de novo' : 'Assistir com som'}
            </button>
          ) : (
            <>
              <button type="button" className="bm__btn" onClick={togglePause} aria-label={mode === 'paused' ? 'Continuar' : 'Pausar'}>
                {mode === 'paused' ? '▶' : '❚❚'}
              </button>
              <button type="button" className="bm__btn" onClick={toggleMute} aria-label={muted ? 'Ativar som' : 'Silenciar'} aria-pressed={muted}>
                {muted ? 'Som desligado' : 'Som ligado'}
              </button>
              <button type="button" className="bm__btn" onClick={playWithSound} aria-label="Recomeçar">
                ↺
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  )
}
