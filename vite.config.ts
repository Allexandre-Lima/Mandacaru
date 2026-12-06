import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Tipagem mínima do process do Node (o projeto não depende de @types/node).
declare const process: { env: Record<string, string | undefined> }

/**
 * Endereço público do site, usado no SEO (canônico, Open Graph, sitemap e JSON-LD).
 * Ordem de prioridade:
 * 1. SITE_URL definido no ambiente (use quando o domínio próprio estiver ativo, ex.: https://yggdrasil.com.br);
 * 2. VERCEL_PROJECT_PRODUCTION_URL, que a Vercel preenche sozinha no build (o endereço .vercel.app de produção);
 * 3. um endereço provisório para builds locais.
 */
const siteUrl = (
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '') ||
  'https://yggdrasil.vercel.app'
).replace(/\/$/, '')

export default defineConfig({
  plugins: [react()],
  define: { 'import.meta.env.VITE_SITE_URL': JSON.stringify(siteUrl) },
})
