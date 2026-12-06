/**
 * Exporta o motion da marca ("Da semente ao fruto") em MP4 1920×1080, 30 fps, com a trilha.
 *
 * Como funciona:
 * 1. Serve a pasta dist/ num servidor local (rode `npm run build` antes).
 * 2. Abre a página com ?render num Chromium sem janela (Playwright). Com esse parâmetro, o BrandMotion
 *    expõe a linha do tempo e a trilha em window.__bmRender.
 * 3. Renderiza a trilha fora de tempo real (OfflineAudioContext) e salva em WAV.
 * 4. Avança a animação quadro a quadro (tl.time) e tira um print de cada um.
 * 5. Junta imagens e som com o ffmpeg em motion/yggdrasil-motion.mp4.
 *
 * Requisitos (uma vez só): `npx playwright install chromium` e o ffmpeg instalado no sistema.
 */
import { spawnSync } from 'node:child_process'
import { createReadStream, existsSync, mkdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const FPS = 30
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.join(root, 'dist')
const outDir = path.join(root, 'motion')
const frames = path.join(outDir, 'frames')

if (!existsSync(path.join(dist, 'index.html'))) {
  console.error('Rode `npm run build` antes de exportar o motion.')
  process.exit(1)
}

// Servidor estático mínimo para a pasta dist/
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' }
const server = createServer((req, res) => {
  const clean = decodeURIComponent(new URL(req.url, 'http://x').pathname)
  let file = path.join(dist, clean)
  if (!file.startsWith(dist) || !existsSync(file) || statSync(file).isDirectory()) file = path.join(dist, 'index.html')
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] ?? 'application/octet-stream' })
  createReadStream(file).pipe(res)
}).listen(0, '127.0.0.1')
await new Promise((r) => server.once('listening', r))
const { port } = server.address()

rmSync(frames, { recursive: true, force: true })
mkdirSync(frames, { recursive: true })

// CHROME_PATH (opcional) usa um Chrome/Chromium já instalado em vez do baixado pelo Playwright
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {})
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 })
await page.goto(`http://127.0.0.1:${port}/?render`, { waitUntil: 'networkidle' })
await page.waitForFunction(() => window.__bmRender)

// Deixa só o palco do motion, em tela cheia, sem os botões
await page.evaluate(async () => {
  await document.fonts.ready
  const bm = document.querySelector('#filme .bm')
  document.body.appendChild(bm) // sai de dentro da rolagem suave (que usa transform)
  const st = document.createElement('style')
  st.textContent = `body > *:not(.bm){display:none!important} html,body{overflow:hidden!important;margin:0;background:#0b0b0c}
    .bm{position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;aspect-ratio:auto!important;max-width:none!important;margin:0!important;z-index:99999}
    .bm__controls{display:none!important}`
  document.head.appendChild(st)
  const img = bm.querySelector('.bm__logo')
  img.loading = 'eager'
  await img.decode().catch(() => {})
  window.__bmRender.tl.pause(0)
})

// Trilha: renderizada no navegador e devolvida como WAV 16 bits estéreo (normalizada sem distorcer)
const wav = await page.evaluate(async () => {
  const buf = await window.__bmRender.renderSoundtrack(48000)
  const ch = [buf.getChannelData(0), buf.getChannelData(1)]
  const n = buf.length
  const out = new DataView(new ArrayBuffer(44 + n * 4))
  const w = (o, s) => [...s].forEach((c, i) => out.setUint8(o + i, c.charCodeAt(0)))
  w(0, 'RIFF'); out.setUint32(4, 36 + n * 4, true); w(8, 'WAVE'); w(12, 'fmt ')
  out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, 2, true); out.setUint32(24, 48000, true)
  out.setUint32(28, 48000 * 4, true); out.setUint16(32, 4, true); out.setUint16(34, 16, true); w(36, 'data'); out.setUint32(40, n * 4, true)
  let peak = 0
  for (const c of ch) for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(c[i]))
  const g = peak > 0.98 ? 0.98 / peak : 1
  for (let i = 0; i < n; i++) for (let k = 0; k < 2; k++) out.setInt16(44 + i * 4 + k * 2, Math.max(-1, Math.min(1, ch[k][i] * g)) * 32767, true)
  const bytes = new Uint8Array(out.buffer)
  let s = ''
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return btoa(s)
})
const wavPath = path.join(outDir, 'trilha.wav')
writeFileSync(wavPath, Buffer.from(wav, 'base64'))

// Quadros
const duration = await page.evaluate(() => window.__bmRender.duration)
const total = Math.round(duration * FPS)
for (let f = 0; f < total; f++) {
  await page.evaluate((t) => {
    const tl = window.__bmRender.tl
    tl.pause()
    tl.time(t, false)
  }, f / FPS)
  await page.screenshot({ path: path.join(frames, `f${String(f).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 93 })
  if (f % 150 === 0) console.log(`quadro ${f} de ${total}`)
}
await browser.close()
server.close()

// Vídeo final (H.264 + AAC, abre rápido na web)
const mp4 = path.join(outDir, 'yggdrasil-motion.mp4')
const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(frames, 'f%05d.jpg'), '-i', wavPath,
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', mp4], { stdio: 'inherit' })
if (r.status !== 0) process.exit(r.status ?? 1)
rmSync(frames, { recursive: true, force: true })
console.log(`Pronto: ${path.relative(root, mp4)}`)
