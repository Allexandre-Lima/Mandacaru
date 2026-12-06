/**
 * Trilha sonora do motion da marca, gerada em código (Web Audio API).
 *
 * Por que em código: sem arquivo para baixar, sem direitos autorais e sincronizada nota a nota com as cenas.
 * Para trocar por uma música própria depois, basta criar outro objeto com a mesma interface `Soundtrack`
 * (por exemplo, usando um <audio>) e entregá-lo ao BrandMotion: a animação usa só `time()` como relógio.
 *
 * Estrutura musical (Ré menor, clima cinematográfico):
 * - Colchão (pad) com acordes que mudam a cada cena.
 * - "Boom" grave em cada virada de cena.
 * - Notas pontuais (pluck/sino) quando raízes, mundos e frutos acendem.
 * - Subida de ruído antes da assinatura.
 */
export interface Soundtrack {
  /** Começa a tocar a partir de `offset` segundos. Precisa ser chamado num gesto do usuário (clique). */
  start(offset?: number): Promise<void>
  pause(): void
  resume(): void
  stop(): void
  setMuted(muted: boolean): void
  /** Posição atual da trilha (s): é o relógio que a animação segue. */
  time(): number
}

/** Momentos das cenas (s). Os mesmos tempos são usados pela animação. */
export const SCENE_TIMES = { seed: 0, roots: 5, trunk: 12, branches: 19, fruits: 31, sign: 38, end: 46 } as const

const midi = (n: number) => 440 * 2 ** ((n - 69) / 12)
// Notas MIDI: D2=38, F2=41, A2=45, C3=48, D3=50, E3=52, F3=53, A3=57, D5=74, F5=77, A5=81, C6=84, D6=86
const CHORDS: [number, number[]][] = [
  [SCENE_TIMES.seed, [38, 45, 53]], // Ré menor
  [SCENE_TIMES.roots, [34, 41, 50]], // Si bemol
  [SCENE_TIMES.trunk, [41, 48, 57]], // Fá
  [SCENE_TIMES.branches, [36, 43, 52]], // Dó
  [SCENE_TIMES.fruits, [33, 40, 48]], // Lá menor
  [SCENE_TIMES.sign, [38, 45, 52, 53]], // Ré menor com nona
]

/** Reverberação simples: resposta ao impulso feita de ruído decaindo. */
function makeReverb(c: BaseAudioContext) {
  const len = c.sampleRate * 3
  const buf = c.createBuffer(2, len, c.sampleRate)
  for (let ch = 0; ch < 2; ch++) {
    const data = buf.getChannelData(ch)
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2.6
  }
  const conv = c.createConvolver()
  conv.buffer = buf
  return conv
}

function schedule(c: BaseAudioContext, out: AudioNode, wet: AudioNode, origin: number, offset: number) {
  const at = (t: number) => origin + t
  const future = (t: number) => t >= offset - 0.05

  // Colchão: cada acorde entra devagar e sai quando o próximo chega
  CHORDS.forEach(([t0, notes], i) => {
    const t1 = i < CHORDS.length - 1 ? CHORDS[i + 1][0] : SCENE_TIMES.end
    if (t1 < offset) return
    const g = c.createGain()
    const lp = c.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = i === CHORDS.length - 1 ? 1600 : 900
    lp.Q.value = 0.6
    g.connect(lp)
    lp.connect(out)
    lp.connect(wet)
    const start = Math.max(at(t0) - 0.6, c.currentTime)
    const peak = i === CHORDS.length - 1 ? 0.07 : 0.055
    g.gain.setValueAtTime(0, start)
    g.gain.linearRampToValueAtTime(peak, Math.max(start + 0.05, at(t0) + 1.2))
    const fade = i === CHORDS.length - 1 ? 3 : 1.6
    g.gain.setValueAtTime(peak, at(t1))
    g.gain.linearRampToValueAtTime(0, at(t1) + fade)
    notes.forEach((n) => {
      ;[-6, 6].forEach((cents) => {
        const o = c.createOscillator()
        o.type = 'sawtooth'
        o.frequency.value = midi(n)
        o.detune.value = cents
        o.connect(g)
        o.start(start)
        o.stop(at(t1) + fade + 0.1)
      })
    })
  })

  // Boom grave nas viradas de cena
  const boom = (t: number, strength = 1) => {
    if (!future(t)) return
    const o = c.createOscillator()
    const g = c.createGain()
    o.type = 'sine'
    o.frequency.setValueAtTime(90, at(t))
    o.frequency.exponentialRampToValueAtTime(38, at(t) + 0.9)
    g.gain.setValueAtTime(0.0001, at(t))
    g.gain.exponentialRampToValueAtTime(0.5 * strength, at(t) + 0.02)
    g.gain.exponentialRampToValueAtTime(0.0001, at(t) + 1.8)
    o.connect(g)
    g.connect(out)
    g.connect(wet)
    o.start(at(t))
    o.stop(at(t) + 2)
  }

  // Nota pontual: sino (seno + harmônico) com cauda longa no reverb
  const bell = (t: number, n: number, vol = 0.12, decay = 2.4) => {
    if (!future(t)) return
    ;[1, 2.01, 3.98].forEach((mult, k) => {
      const o = c.createOscillator()
      const g = c.createGain()
      o.type = k === 0 ? 'triangle' : 'sine'
      o.frequency.value = midi(n) * mult
      const v = vol / (k + 1) ** 1.6
      g.gain.setValueAtTime(0.0001, at(t))
      g.gain.exponentialRampToValueAtTime(v, at(t) + 0.01)
      g.gain.exponentialRampToValueAtTime(0.0001, at(t) + decay / (k + 1))
      o.connect(g)
      g.connect(out)
      g.connect(wet)
      o.start(at(t))
      o.stop(at(t) + decay + 0.1)
    })
  }

  // Subida de ruído filtrado (antes da assinatura)
  const riser = (t: number, dur: number) => {
    if (!future(t + dur)) return
    const len = Math.ceil(c.sampleRate * dur)
    const buf = c.createBuffer(1, len, c.sampleRate)
    const d = buf.getChannelData(0)
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1
    const src = c.createBufferSource()
    src.buffer = buf
    const bp = c.createBiquadFilter()
    bp.type = 'bandpass'
    bp.Q.value = 1.2
    bp.frequency.setValueAtTime(300, at(t))
    bp.frequency.exponentialRampToValueAtTime(6000, at(t) + dur)
    const g = c.createGain()
    g.gain.setValueAtTime(0.0001, at(t))
    g.gain.exponentialRampToValueAtTime(0.09, at(t) + dur)
    g.gain.exponentialRampToValueAtTime(0.0001, at(t) + dur + 0.25)
    src.connect(bp)
    bp.connect(g)
    g.connect(out)
    g.connect(wet)
    src.start(Math.max(at(t), c.currentTime))
    src.stop(at(t) + dur + 0.3)
  }

  const T = SCENE_TIMES
  // Semente: uma nota que "acende"
  bell(0.8, 74, 0.08, 4)
  bell(3.2, 81, 0.05, 4)
  // Raízes: notas graves, uma por raiz
  boom(T.roots, 0.8)
  ;[50, 53, 57, 50, 55, 53, 48, 50].forEach((n, i) => bell(T.roots + 0.4 + i * 0.75, n, 0.1, 1.8))
  // Tronco: sobe uma escala
  boom(T.trunk, 0.9)
  ;[62, 64, 65, 67, 69].forEach((n, i) => bell(T.trunk + 1 + i * 1.1, n, 0.08, 2))
  // Galhos: um sino por mundo
  boom(T.branches)
  ;[74, 77, 81, 84, 86].forEach((n, i) => bell(T.branches + 2 + i * 1.9, n, 0.11, 3))
  // Frutos: brilho em arpejo
  boom(T.fruits, 0.8)
  ;[81, 84, 86, 88, 89, 93].forEach((n, i) => bell(T.fruits + 0.6 + i * 0.85, n, 0.06, 1.6))
  riser(T.sign - 2.4, 2.4)
  // Assinatura
  boom(T.sign, 1.2)
  bell(T.sign, 62, 0.12, 5)
  bell(T.sign, 69, 0.1, 5)
  bell(T.sign + 0.02, 74, 0.08, 5)
}

/** Monta a mesa de som (seco + reverb → mestre → compressor → saída) e agenda a trilha inteira. */
function wire(c: BaseAudioContext, origin: number, offset: number, volume: number) {
  const master = c.createGain()
  master.gain.value = volume
  const comp = c.createDynamicsCompressor()
  const wet = c.createGain()
  wet.gain.value = 0.35
  const reverb = makeReverb(c)
  wet.connect(reverb)
  reverb.connect(master)
  master.connect(comp)
  comp.connect(c.destination)
  const dry = c.createGain()
  dry.connect(master)
  schedule(c, dry, wet, origin, offset)
  return master
}

/**
 * Renderiza a trilha inteira fora de tempo real (OfflineAudioContext), para exportar o vídeo MP4
 * com exatamente o mesmo som do site. Devolve o áudio em estéreo.
 */
export function renderSoundtrack(sampleRate = 48000): Promise<AudioBuffer> {
  const c = new OfflineAudioContext(2, Math.ceil(sampleRate * (SCENE_TIMES.end + 1)), sampleRate)
  wire(c, 0, 0, 0.9)
  return c.startRendering()
}

export function createSoundtrack(): Soundtrack {
  let ctx: AudioContext | null = null
  let master: GainNode | null = null
  let origin = 0 // ctx.currentTime que corresponde ao segundo 0 da trilha
  let muted = false

  return {
    async start(offset = 0) {
      this.stop()
      const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      ctx = new Ctor()
      await ctx.resume()
      origin = ctx.currentTime + 0.05 - offset
      master = wire(ctx, origin, offset, muted ? 0 : 0.9)
    },
    pause() {
      void ctx?.suspend()
    },
    resume() {
      void ctx?.resume()
    },
    stop() {
      if (ctx) void ctx.close()
      ctx = null
      master = null
    },
    setMuted(m) {
      muted = m
      if (master && ctx) master.gain.setTargetAtTime(m ? 0 : 0.9, ctx.currentTime, 0.05)
    },
    time() {
      return ctx ? Math.max(0, ctx.currentTime - origin) : 0
    },
  }
}
