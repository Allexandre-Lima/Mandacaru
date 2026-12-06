/**
 * Pré-renderização e arquivos de SEO/GEO, rodado no fim do `npm run build`.
 *
 * 1. Importa o bundle de servidor (dist/.ssr/entry-server.js) e gera o HTML da página.
 * 2. Escreve em dist/index.html: o conteúdo dentro de #root e, no <head>, título, descrição,
 *    endereço canônico, Open Graph/Twitter e o JSON-LD (schema.org).
 * 3. Gera dist/robots.txt, dist/sitemap.xml e dist/llms.txt (resumo da marca para IAs).
 * 4. Apaga dist/.ssr, que só serve para o build.
 *
 * Os dados vêm de src/data/seo.ts e src/data/site.ts: não edite textos aqui.
 */
import { readFile, rm, writeFile } from 'node:fs/promises'
import { fileURLToPath, pathToFileURL } from 'node:url'
import path from 'node:path'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.join(root, 'dist')
const ssrDir = path.join(dist, '.ssr')

const { render, SITE, BUSINESS, FAQ, jsonLd } = await import(pathToFileURL(path.join(ssrDir, 'entry-server.js')).href)

/** Escapa texto para atributos HTML. */
const attr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
/** JSON seguro dentro de <script>: impede que um "</script>" no texto feche a tag. */
const safeJson = (o) => JSON.stringify(o).replace(/</g, '\\u003c')

const url = `${SITE.url}/`
const image = `${SITE.url}${SITE.ogImage}`

const faqLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
}

const head = [
  `<title>${attr(SITE.title)}</title>`,
  `<meta name="description" content="${attr(SITE.description)}" />`,
  `<link rel="canonical" href="${url}" />`,
  `<meta name="robots" content="index, follow, max-image-preview:large" />`,
  `<meta name="author" content="${attr(BUSINESS.founder.name)}" />`,
  `<meta property="og:type" content="website" />`,
  `<meta property="og:locale" content="${SITE.locale}" />`,
  `<meta property="og:site_name" content="${attr(SITE.name)}" />`,
  `<meta property="og:title" content="${attr(SITE.title)}" />`,
  `<meta property="og:description" content="${attr(SITE.description)}" />`,
  `<meta property="og:url" content="${url}" />`,
  `<meta property="og:image" content="${image}" />`,
  `<meta property="og:image:width" content="1200" />`,
  `<meta property="og:image:height" content="630" />`,
  `<meta property="og:image:alt" content="${attr(BUSINESS.name)}" />`,
  `<meta name="twitter:card" content="summary_large_image" />`,
  `<meta name="twitter:title" content="${attr(SITE.title)}" />`,
  `<meta name="twitter:description" content="${attr(SITE.description)}" />`,
  `<meta name="twitter:image" content="${image}" />`,
  `<meta name="geo.region" content="BR-${BUSINESS.address.region}" />`,
  `<meta name="geo.placename" content="${attr(BUSINESS.address.city)}" />`,
  `<script type="application/ld+json">${safeJson(jsonLd())}</script>`,
  `<script type="application/ld+json">${safeJson(faqLd)}</script>`,
].join('\n    ')

let html = await readFile(path.join(dist, 'index.html'), 'utf8')
html = html
  .replace(/<title>[\s\S]*?<\/title>\s*/, '')
  .replace(/<meta name="description"[^>]*>\s*/, '')
  .replace('<!--seo-->', head)
  .replace('<div id="root"></div>', `<div id="root">${render()}</div>`)
if (!html.includes('application/ld+json')) throw new Error('Marcador <!--seo--> não encontrado em index.html.')
await writeFile(path.join(dist, 'index.html'), html)

await writeFile(
  path.join(dist, 'robots.txt'),
  `User-agent: *\nAllow: /\n\nSitemap: ${SITE.url}/sitemap.xml\n`,
)

const today = new Date().toISOString().slice(0, 10)
await writeFile(
  path.join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${url}</loc><lastmod>${today}</lastmod></url>\n</urlset>\n`,
)

// llms.txt: resumo em Markdown que assistentes de IA podem ler para citar a marca corretamente
const a = BUSINESS.address
await writeFile(
  path.join(dist, 'llms.txt'),
  [
    `# ${BUSINESS.name}`,
    '',
    `> ${SITE.description}`,
    '',
    `- Fundador: ${BUSINESS.founder.name} (${BUSINESS.founder.jobTitle.toLowerCase()})`,
    `- Sede: ${a.streetAddress}, ${a.neighborhood}, ${a.city} - ${a.region}`,
    `- Atendimento: todo o ${BUSINESS.areaServed}, remoto`,
    `- Contato: ${BUSINESS.email} · WhatsApp +55 41 98491-2321`,
    ...BUSINESS.sameAs.map((s) => `- Rede: ${s}`),
    '',
    '## Serviços',
    '',
    ...BUSINESS.services.map((s) => `- ${s}`),
    '',
    '## Links',
    '',
    `- [Site](${url})`,
    `- [Serviços](${url}#servicos)`,
    `- [Sobre](${url}#sobre)`,
    `- [Processo](${url}#processo)`,
    `- [Perguntas frequentes](${url}#duvidas)`,
    `- [Contato](${url}#contato)`,
    `- [WhatsApp](https://wa.me/${BUSINESS.telephone.replace(/\D/g, '')})`,
    ...BUSINESS.sameAs.map((s) => `- [${new URL(s).hostname.replace('www.', '')}](${s})`),
    '',
    '## Perguntas frequentes',
    '',
    ...FAQ.flatMap((f) => [`### ${f.q}`, '', f.a, '']),
  ].join('\n'),
)

await rm(ssrDir, { recursive: true, force: true })
console.log('Pré-renderização concluída: index.html, robots.txt, sitemap.xml e llms.txt.')
