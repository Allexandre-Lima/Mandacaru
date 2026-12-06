/**
 * Entrada de servidor, usada SÓ no build (nunca no navegador).
 *
 * O `scripts/prerender.mjs` importa este módulo depois do `vite build --ssr`, chama `render()`
 * e grava o HTML resultante dentro do index.html. Assim o conteúdo já chega pronto para
 * o Google e para os robôs de IA, que muitas vezes não executam JavaScript.
 * No navegador, o React "hidrata" esse HTML (main.tsx) e as animações assumem.
 */
import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import App from './App'

export { BUSINESS, jsonLd, SITE } from './data/seo'
export { FAQ } from './data/site'

/** HTML do <App /> como texto. Efeitos (GSAP, observers) não rodam aqui, só no navegador. */
export function render(): string {
  return renderToString(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}
