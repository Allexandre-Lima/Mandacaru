/**
 * Ponto de entrada no navegador.
 *
 * - No build, o HTML da página é gerado de antemão (ver entry-server.tsx e scripts/prerender.mjs).
 *   Se #root já tem conteúdo, o React apenas o "hidrata": reaproveita o HTML e liga os eventos.
 * - Em desenvolvimento (npm run dev) #root vem vazio e o React monta tudo do zero.
 *
 * StrictMode roda os efeitos duas vezes em desenvolvimento: todo efeito do site precisa ter limpeza
 * (useGSAP e os hooks já devolvem a sua), e isso não acontece no build de produção.
 */
import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import App from './App'
import './styles/base.css'

const root = document.getElementById('root')
if (!root) throw new Error('Elemento #root não encontrado no index.html.')

const app = (
  <StrictMode>
    <App />
  </StrictMode>
)

if (root.hasChildNodes()) hydrateRoot(root, app)
else createRoot(root).render(app)
