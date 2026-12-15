import { useRef, type ReactNode } from 'react'
import type { Service } from '../../data/types'
import { gsap, useGSAP } from '../../lib/gsap'

/**
 * Cenas animadas dos serviços: "interfaces vivas em traço dourado".
 *
 * Cada serviço mostra uma pequena tela (navegador, editor, fluxo, jogo, prancheta) desenhada em linha
 * dourada. Duas fases, ambas com GSAP:
 * 1. Montagem (`build`): a moldura se desenha (DrawSVG) e o conteúdo se encaixa, uma vez, quando o
 *    painel entra na tela.
 * 2. Vida (`loop`): um ciclo sutil e infinito (cursor, pulso, personagem...), que pausa sempre que o
 *    painel sai da tela, para não gastar processamento.
 * Visibilidade via IntersectionObserver: funciona tanto na travessia fixa (trilho movido por transform)
 * quanto no trilho nativo do celular.
 * Movimento reduzido: só a cena final, parada, até a pessoa ligar a animação (ver Services).
 * Toda a cena é decorativa (aria-hidden): o texto do painel já descreve o serviço.
 */

type Scene = { build: gsap.core.Timeline; loop: gsap.core.Timeline }
type SceneFactory = (q: (sel: string) => Element[]) => Scene

/** Moldura de janela comum a todas as cenas (borda, barra superior e três pontos). */
function Frame({ children }: { children?: ReactNode }) {
  return (
    <g className="sc-chrome">
      <rect className="sc-draw" x="8" y="8" width="384" height="284" rx="14" />
      <line className="sc-draw" x1="8" y1="38" x2="392" y2="38" />
      <circle className="sc-dot sc-fill" cx="26" cy="23" r="4" />
      <circle className="sc-dot" cx="40" cy="23" r="4" />
      <circle className="sc-dot" cx="54" cy="23" r="4" />
      {children}
    </g>
  )
}

/** Início comum da montagem: moldura se desenha e os pontos aparecem. */
function buildFrame(q: (sel: string) => Element[]) {
  return gsap
    .timeline({ paused: true, defaults: { ease: 'power3.out' } })
    .from(q('.sc-chrome .sc-draw'), { drawSVG: '0%', duration: 0.9, ease: 'power2.inOut', stagger: 0.15 })
    .from(q('.sc-dot'), { scale: 0, transformOrigin: '50% 50%', stagger: 0.06, duration: 0.3 }, '-=0.4')
}

/* ------------------------------------------------------------------ */
/* Sites e front-end: página que se monta, cursor que navega e clica   */
/* ------------------------------------------------------------------ */
function WebArt() {
  return (
    <>
      <Frame>
        <rect className="sc-draw" x="90" y="16" width="220" height="14" rx="7" />
      </Frame>
      <rect className="w-bar sc-fill" x="28" y="52" width="40" height="10" rx="2" />
      {[250, 288, 326].map((x) => (
        <rect key={x} className="w-bar sc-soft" x={x} y="55" width="28" height="5" rx="2.5" />
      ))}
      <rect className="w-bar sc-fill" x="28" y="86" width="176" height="14" rx="3" />
      <rect className="w-bar sc-fill" x="28" y="108" width="124" height="14" rx="3" />
      <rect className="w-bar sc-soft" x="28" y="134" width="150" height="5" rx="2.5" />
      <rect className="w-bar sc-soft" x="28" y="144" width="110" height="5" rx="2.5" />
      <rect className="w-btn sc-tint" x="28" y="158" width="84" height="22" rx="11" />
      <rect className="w-img sc-draw" x="226" y="80" width="146" height="100" rx="8" />
      <path className="w-img sc-draw" d="M236 170l32-36 22 24 16-14 36 26" />
      <circle className="w-img sc-draw" cx="342" cy="104" r="9" />
      {[28, 150, 272].map((x, i) => (
        <g key={x} className="w-card">
          <rect className="sc-tint" x={x} y="198" width="100" height="78" rx="8" />
          <rect className="sc-fill" x={x + 12} y="212" width="26" height="26" rx="6" />
          <rect className="sc-soft" x={x + 12} y="248" width={i === 1 ? 70 : 60} height="5" rx="2.5" />
          <rect className="sc-soft" x={x + 12} y="258" width="44" height="5" rx="2.5" />
        </g>
      ))}
      <circle className="w-rip" cx="0" cy="0" r="14" />
      <path className="w-cur sc-cursor" d="M0 0v18l5-5 4 9 4-2-4-8h7z" />
    </>
  )
}

const web: SceneFactory = (q) => {
  const cur = q('.w-cur')
  const rip = q('.w-rip')
  const btn = q('.w-btn')
  const cards = q('.w-card')
  gsap.set(cur, { x: 420, y: 300 })
  gsap.set(rip, { x: 70, y: 169, scale: 0, opacity: 0, transformOrigin: '50% 50%' })

  const click = (x: number, y: number) =>
    gsap
      .timeline()
      .set(rip, { x, y, scale: 0, opacity: 0.8 })
      .to(cur, { scale: 0.85, duration: 0.1, yoyo: true, repeat: 1, transformOrigin: '0 0' })
      .to(rip, { scale: 1.6, opacity: 0, duration: 0.6, ease: 'power2.out' }, '<')

  const build = buildFrame(q)
    .from(q('.w-bar'), { scaleX: 0, transformOrigin: '0% 50%', stagger: 0.05, duration: 0.5 }, '-=0.2')
    .from(q('.w-img'), { drawSVG: '0%', duration: 0.8, stagger: 0.1 }, '<0.1')
    .from(btn, { scale: 0, transformOrigin: '50% 50%', duration: 0.45, ease: 'back.out(2)' }, '-=0.5')
    .from(cards, { y: 24, opacity: 0, stagger: 0.08, duration: 0.5 }, '-=0.3')
    .to(cur, { x: 82, y: 168, duration: 0.8, ease: 'power3.inOut' }, '-=0.2')
    .add(click(70, 169))

  const loop = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 0.6, defaults: { ease: 'power3.inOut' } })
  ;[78, 200, 322].forEach((x, i) => {
    loop
      .to(cur, { x: x + 20, y: 236, duration: 0.7 })
      .to(cards[i], { y: -6, duration: 0.3, ease: 'power2.out' }, '-=0.15')
      .to(cards[i], { y: 0, duration: 0.4, ease: 'power2.inOut' }, '+=0.35')
  })
  loop.to(cur, { x: 82, y: 168, duration: 0.8 }).add(click(70, 169)).to(btn, { scale: 1.06, transformOrigin: '50% 50%', duration: 0.2, yoyo: true, repeat: 1 }, '<')
  return { build, loop }
}

/* ------------------------------------------------------------------ */
/* Vibe coding: código digitado vira protótipo funcionando              */
/* ------------------------------------------------------------------ */
const CODE = [
  [28, 90, 1], [40, 120, 0], [40, 70, 0], [52, 104, 1], [52, 60, 0], [40, 40, 0],
  [28, 70, 1], [40, 112, 0], [52, 84, 0], [52, 96, 1], [28, 30, 0],
] as const
const BARS = [34, 52, 28, 64, 46]

function VibeArt() {
  return (
    <>
      <Frame />
      <line className="sc-draw v-div" x1="200" y1="38" x2="200" y2="292" />
      {CODE.map(([x, w, strong], i) => (
        <g key={i}>
          <circle className="sc-soft v-num" cx="18" cy={57 + i * 17} r="1.6" />
          <rect className={`v-code ${strong ? 'sc-fill' : 'sc-soft'}`} x={x} y={54 + i * 17} width={w} height="6" rx="3" />
        </g>
      ))}
      <rect className="v-caret sc-fill" x="62" y="222" width="2" height="12" />
      <rect className="v-prompt sc-tint" x="18" y="250" width="168" height="30" rx="8" />
      <path className="v-prompt sc-draw" d="M34 265l4-8 4 8-4 8z M48 262h66 M48 270h44" />
      <rect className="v-ui sc-tint" x="214" y="52" width="164" height="104" rx="8" />
      {BARS.map((h, i) => (
        <rect key={i} className="v-bar sc-fill" x={230 + i * 28} y={142 - h} width="16" height={h} rx="3" />
      ))}
      <rect className="v-ui sc-tint" x="214" y="168" width="42" height="22" rx="11" />
      <circle className="v-knob sc-fill" cx="226" cy="179" r="7" />
      <rect className="v-ui sc-fill" x="266" y="168" width="112" height="22" rx="11" />
      {[0, 1, 2].map((i) => (
        <g key={i} className="v-row">
          <rect className="sc-draw" x="214" y={204 + i * 26} width="14" height="14" rx="3" />
          <path className="v-check sc-draw" d={`M217 ${211 + i * 26}l3 3 6-7`} />
          <rect className="sc-soft" x="238" y={208 + i * 26} width={[110, 86, 124][i]} height="6" rx="3" />
        </g>
      ))}
    </>
  )
}

const vibe: SceneFactory = (q) => {
  const code = q('.v-code')
  const bars = q('.v-bar')
  const checks = q('.v-check')
  const build = buildFrame(q)
    .from(q('.v-div'), { drawSVG: '0%', duration: 0.6 }, '-=0.3')
    .from(q('.v-num'), { opacity: 0, stagger: 0.03, duration: 0.2 }, '<')
    .from(code, { scaleX: 0, transformOrigin: '0% 50%', stagger: 0.09, duration: 0.35, ease: 'steps(6)' }, '<0.1')
    .from(q('.v-prompt'), { opacity: 0, y: 10, duration: 0.4 }, '-=0.3')
    .from(q('.v-ui, .v-knob, .v-row'), { opacity: 0, scale: 0.9, transformOrigin: '50% 50%', stagger: 0.08, duration: 0.45 }, '-=0.6')
    .from(bars, { scaleY: 0, transformOrigin: '50% 100%', stagger: 0.06, duration: 0.5, ease: 'back.out(1.6)' }, '-=0.3')
    .from(checks, { drawSVG: '0%', stagger: 0.12, duration: 0.3 }, '-=0.2')

  const caret = gsap.to(q('.v-caret'), { opacity: 0, duration: 0.5, repeat: -1, yoyo: true, ease: 'steps(1)', paused: true })
  const loop = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 0.8, onStart: () => void caret.play(), defaults: { ease: 'power3.inOut' } })
  const tail = code.slice(-4)
  loop
    .to(tail, { scaleX: 0, transformOrigin: '0% 50%', stagger: { each: 0.08, from: 'end' }, duration: 0.25, ease: 'steps(4)' })
    .to(tail, { scaleX: 1, stagger: 0.12, duration: 0.35, ease: 'steps(6)' })
    .to(bars, { scaleY: () => gsap.utils.random(0.45, 1.25), transformOrigin: '50% 100%', stagger: 0.05, duration: 0.6 }, '-=0.1')
    .to(q('.v-knob'), { x: 20, duration: 0.35 }, '<0.2')
    .to(checks, { drawSVG: '0%', duration: 0.2, stagger: 0.05 }, '<')
    .to(checks, { drawSVG: '100%', duration: 0.3, stagger: 0.18 }, '+=0.2')
    .to(q('.v-knob'), { x: 0, duration: 0.35 }, '+=0.5')
    .to(bars, { scaleY: 1, stagger: 0.05, duration: 0.6 }, '<')
  return { build, loop }
}

/* ------------------------------------------------------------------ */
/* IA e automação: fluxo de nós com pulso dourado percorrendo as ligações */
/* ------------------------------------------------------------------ */
const NODES = [
  { x: 22, y: 136, label: 'Gatilho', icon: 'M47 146l-6 11h6l-3 10 9-13h-6l3-8z' },
  { x: 162, y: 136, label: 'Agente IA', icon: 'M197 145l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5z' },
  { x: 304, y: 64, label: 'E-mail', icon: 'M327 76h22v15h-22z M327 76l11 9 11-9' },
  { x: 304, y: 208, label: 'Planilha', icon: 'M327 219h22v17h-22z M327 225h22 M327 231h22 M335 219v17' },
]
const EDGES = ['M92 158C126 158 128 158 162 158', 'M232 150C268 150 268 86 304 86', 'M232 166C268 166 268 230 304 230']

function IaArt() {
  return (
    <>
      <defs>
        <pattern id="sc-grid-ia" width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1" className="sc-soft" />
        </pattern>
      </defs>
      <Frame />
      <rect className="i-grid" x="9" y="39" width="382" height="252" rx="12" fill="url(#sc-grid-ia)" />
      {EDGES.map((d, i) => (
        <path key={i} className="i-edge sc-draw" d={d} />
      ))}
      {NODES.map((n) => (
        <g key={n.label} className="i-node">
          <rect className="sc-tint" x={n.x} y={n.y} width="70" height="44" rx="10" />
          <path className="sc-draw" d={n.icon} />
          <text className="sc-text" x={n.x + 35} y={n.y + 60} textAnchor="middle">
            {n.label}
          </text>
          <g className="i-ok">
            <circle className="sc-fill" cx={n.x + 66} cy={n.y + 4} r="8" />
            <path className="sc-on-fill" d={`M${n.x + 62} ${n.y + 4}l3 3 5-6`} />
          </g>
        </g>
      ))}
      {EDGES.map((_, i) => (
        <circle key={i} className="i-pulse sc-fill" r="4.5" />
      ))}
      <text className="i-count sc-text" x="28" y="62">
        tarefas automatizadas: <tspan className="i-num">0</tspan>
      </text>
    </>
  )
}

const ia: SceneFactory = (q) => {
  const nodes = q('.i-node')
  const edges = q('.i-edge')
  const pulses = q('.i-pulse')
  const oks = q('.i-ok')
  const num = q('.i-num')[0]
  let count = 0
  gsap.set(pulses, { opacity: 0 })
  gsap.set(oks, { scale: 0, transformOrigin: '50% 50%' })

  const build = buildFrame(q)
    .from(q('.i-grid'), { opacity: 0, duration: 0.6 }, '-=0.3')
    .from(nodes, { scale: 0.6, opacity: 0, transformOrigin: '50% 50%', stagger: 0.12, duration: 0.5, ease: 'back.out(1.8)' }, '-=0.3')
    .from(edges, { drawSVG: '0%', stagger: 0.15, duration: 0.6 }, '-=0.3')
    .from(q('.i-count'), { opacity: 0, duration: 0.4 }, '-=0.2')

  const travel = (i: number) =>
    gsap
      .timeline()
      .set(pulses[i], { opacity: 1 })
      .to(pulses[i], { motionPath: { path: edges[i] as SVGPathElement, align: edges[i] as SVGPathElement, alignOrigin: [0.5, 0.5] }, duration: 0.9, ease: 'power1.inOut' })
      .set(pulses[i], { opacity: 0 })
  const flash = (i: number) => gsap.timeline().to(nodes[i], { scale: 1.08, transformOrigin: '50% 50%', duration: 0.15, yoyo: true, repeat: 1 })

  const loop = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 0.5 })
  loop
    .add(flash(0))
    .add(travel(0))
    .add(flash(1))
    .add(travel(1), '+=0.15')
    .add(travel(2), '<')
    .add(flash(2))
    .add(flash(3), '<')
    .to([oks[2], oks[3]], { scale: 1, duration: 0.35, ease: 'back.out(2.4)' }, '<')
    .call(() => {
      count += 1
      if (num) num.textContent = String(count)
    })
    .to([oks[2], oks[3]], { scale: 0, duration: 0.25, ease: 'power2.in' }, '+=0.9')
  return { build, loop }
}

/* ------------------------------------------------------------------ */
/* Jogos 2D: personagem saltando entre plataformas e pegando moedas    */
/* ------------------------------------------------------------------ */
function GamesArt() {
  return (
    <>
      <Frame />
      <text className="g-hud sc-text" x="24" y="60">
        ★ <tspan className="g-score">000</tspan>
      </text>
      <path className="g-hud sc-fill" d="M346 52c-3-4-9-1-6 4l6 5 6-5c3-5-3-8-6-4z M366 52c-3-4-9-1-6 4l6 5 6-5c3-5-3-8-6-4z" />
      <path className="g-cloud sc-draw" d="M70 96h46c0-10-14-12-18-6-4-8-20-6-20 2-6 0-8 4-8 4z" />
      <path className="g-cloud sc-draw" d="M230 78h40c0-9-12-11-16-5-3-7-17-5-17 2-5 0-7 3-7 3z" />
      <line className="g-plat sc-draw" x1="9" y1="262" x2="391" y2="262" />
      <rect className="g-plat sc-tint" x="40" y="230" width="90" height="10" rx="3" />
      <rect className="g-plat sc-tint" x="160" y="190" width="90" height="10" rx="3" />
      <rect className="g-plat sc-tint" x="280" y="150" width="90" height="10" rx="3" />
      {[
        [145, 124],
        [265, 84],
      ].map(([cx, cy]) => (
        <g key={cx} className="g-coin">
          <circle className="sc-fill" cx={cx} cy={cy} r="7" />
          <line className="sc-on-fill" x1={cx} y1={cy - 3.5} x2={cx} y2={cy + 3.5} />
        </g>
      ))}
      <g className="g-hero">
        <rect className="sc-fill" x="74" y="208" width="22" height="22" rx="5" />
        <rect className="sc-on-fill-solid" x="85" y="214" width="3" height="6" rx="1.5" />
        <rect className="sc-on-fill-solid" x="91" y="214" width="3" height="6" rx="1.5" />
      </g>
    </>
  )
}

const games: SceneFactory = (q) => {
  const hero = q('.g-hero')
  const coins = q('.g-coin')
  const score = q('.g-score')[0]
  let points = 0
  const addPoints = () => {
    points += 10
    if (score) score.textContent = String(points).padStart(3, '0')
  }

  const build = buildFrame(q)
    .from(q('.g-plat'), { scaleX: 0, transformOrigin: '50% 50%', stagger: 0.1, duration: 0.5 }, '-=0.3')
    .from(q('.g-cloud'), { drawSVG: '0%', duration: 0.8, stagger: 0.2 }, '<')
    .from(q('.g-hud'), { opacity: 0, duration: 0.4 }, '<0.2')
    .from(coins, { scale: 0, transformOrigin: '50% 50%', stagger: 0.12, duration: 0.4, ease: 'back.out(2.4)' }, '-=0.2')
    .from(hero, { y: -150, duration: 0.7, ease: 'bounce.out' }, '-=0.1')

  const squash = () =>
    gsap.timeline().to(hero, { scaleY: 0.78, scaleX: 1.18, transformOrigin: '50% 100%', duration: 0.08 }).to(hero, { scaleY: 1, scaleX: 1, duration: 0.25, ease: 'back.out(3)' })
  const collect = (i: number) => gsap.timeline().to(coins[i], { scale: 1.6, opacity: 0, transformOrigin: '50% 50%', duration: 0.3 }).call(addPoints, undefined, 0)
  const jump = (path: { x: number; y: number }[], d = 0.75) =>
    gsap.to(hero, { motionPath: { path, curviness: 1.4 }, duration: d, ease: 'power1.inOut' })

  const loop = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 0.4 })
  loop
    .to(coins, { y: -4, duration: 0.4, yoyo: true, repeat: 1, ease: 'sine.inOut' })
    .add(jump([{ x: 60, y: -95 }, { x: 120, y: -40 }]))
    .add(collect(0), '<0.32')
    .add(squash())
    .add(jump([{ x: 180, y: -135 }, { x: 240, y: -80 }]), '+=0.2')
    .add(collect(1), '<0.32')
    .add(squash())
    .add(jump([{ x: 150, y: -160 }, { x: 0, y: 0 }], 1.1), '+=0.4')
    .add(squash())
    .to(coins, { scale: 1, opacity: 1, duration: 0.4, ease: 'back.out(2.4)' }, '-=0.1')
  return { build, loop }
}

/* ------------------------------------------------------------------ */
/* Design: formas soltas se organizam numa peça; a seleção passeia      */
/* ------------------------------------------------------------------ */
const PALETTE = ['#C9A45B', '#E8D29A', '#7F6120', '#2a2622', '#e9ddc5']

function DesignArt() {
  return (
    <>
      <Frame />
      {[64, 92, 120, 148].map((y) => (
        <rect key={y} className="d-tool sc-draw" x="22" y={y} width="18" height="18" rx="4" />
      ))}
      <rect className="d-board sc-draw" x="104" y="52" width="192" height="226" rx="4" strokeDasharray="4 5" />
      <g className="d-el">
        <rect className="sc-tint" x="120" y="68" width="160" height="92" rx="6" />
        <circle className="sc-draw" cx="250" cy="94" r="12" />
        <path className="sc-draw" d="M128 152l34-38 24 26 18-16 40 28" />
      </g>
      <rect className="d-el sc-fill" x="120" y="176" width="128" height="14" rx="3" />
      <rect className="d-el sc-fill" x="120" y="196" width="88" height="14" rx="3" />
      <rect className="d-el sc-soft" x="120" y="222" width="110" height="5" rx="2.5" />
      <rect className="d-el sc-soft" x="120" y="232" width="80" height="5" rx="2.5" />
      <circle className="d-el d-accent" cx="262" cy="244" r="16" fill={PALETTE[0]} />
      {PALETTE.map((c, i) => (
        <circle key={c} className="d-sw" cx="346" cy={74 + i * 30} r="10" fill={c} />
      ))}
      <circle className="d-ring sc-draw" cx="346" cy="74" r="15" />
      <rect className="d-sel" x="116" y="64" width="168" height="100" rx="4" />
    </>
  )
}

const design: SceneFactory = (q) => {
  const els = q('.d-el')
  const sws = q('.d-sw')
  const ring = q('.d-ring')
  const sel = q('.d-sel')
  const accent = q('.d-accent')
  gsap.set(sel, { opacity: 0 })

  const build = buildFrame(q)
    .from(q('.d-tool'), { drawSVG: '0%', stagger: 0.06, duration: 0.4 }, '-=0.3')
    .from(q('.d-board'), { opacity: 0, duration: 0.5 }, '<')
    .from(
      els,
      {
        x: () => gsap.utils.random(-120, 120),
        y: () => gsap.utils.random(-80, 80),
        rotation: () => gsap.utils.random(-40, 40),
        opacity: 0,
        transformOrigin: '50% 50%',
        stagger: 0.08,
        duration: 0.9,
        ease: 'expo.out',
      },
      '-=0.2',
    )
    .from(sws, { scale: 0, transformOrigin: '50% 50%', stagger: 0.07, duration: 0.35, ease: 'back.out(2.4)' }, '-=0.5')
    .from(ring, { drawSVG: '0%', duration: 0.5 }, '-=0.1')
    .to(sel, { opacity: 1, duration: 0.3 })

  const boxes = [
    { x: 116, y: 64, width: 168, height: 100 },
    { x: 116, y: 172, width: 136, height: 42 },
    { x: 242, y: 224, width: 40, height: 40 },
  ]
  const loop = gsap.timeline({ paused: true, repeat: -1, defaults: { ease: 'power3.inOut' } })
  boxes.forEach((b) => loop.to(sel, { attr: b, duration: 0.6 }, '+=0.8'))
  PALETTE.slice(1, 4).forEach((c, i) => {
    loop
      .to(ring, { y: (i + 1) * 30, duration: 0.45 }, '+=0.35')
      .to(accent, { attr: { fill: c }, duration: 0.3, ease: 'power1.out' }, '-=0.1')
      .to(accent, { scale: 1.15, transformOrigin: '50% 50%', duration: 0.15, yoyo: true, repeat: 1 }, '<')
  })
  loop
    .to(ring, { y: 0, duration: 0.5 }, '+=0.5')
    .to(accent, { attr: { fill: PALETTE[0] }, duration: 0.3 }, '<0.2')
    .to(sel, { attr: boxes[0], duration: 0.6 }, '+=0.4')
  return { build, loop }
}

const SCENES: Record<Service['id'], { Art: () => JSX.Element; make: SceneFactory }> = {
  web: { Art: WebArt, make: web },
  vibe: { Art: VibeArt, make: vibe },
  ia: { Art: IaArt, make: ia },
  games: { Art: GamesArt, make: games },
  design: { Art: DesignArt, make: design },
}

/**
 * Cena animada de um serviço (SVG decorativo + animação GSAP).
 * @param id Id do serviço (mesmo de SERVICES em src/data/site.ts).
 * @param animate Libera a montagem e o ciclo; sem ele, a cena fica parada no estado final.
 */
export function ServiceScene({ id, animate }: { id: Service['id']; animate: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const { Art, make } = SCENES[id]

  useGSAP(
    () => {
      const root = ref.current
      if (!root || !animate) return
      const q = (sel: string) => gsap.utils.toArray<Element>(sel, root)
      const { build, loop } = make(q)
      let built = false
      build.eventCallback('onComplete', () => {
        built = true
        loop.play()
      })
      const io = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            if (!built) build.play()
            else loop.resume()
          } else if (built) loop.pause()
        },
        { threshold: 0.35 },
      )
      io.observe(root)
      return () => io.disconnect()
    },
    { scope: ref, dependencies: [animate], revertOnUpdate: true },
  )

  return (
    <div ref={ref} className="jpanel__scene" aria-hidden="true">
      <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid meet">
        <Art />
      </svg>
    </div>
  )
}
