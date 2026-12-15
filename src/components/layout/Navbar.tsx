/**
 * Barra de navegação fixa.
 *
 * - Fica transparente no topo e ganha fundo sólido depois de 24px de rolagem (ou com o menu aberto).
 * - Destaca a seção visível (useActiveSection) com `aria-current`, lido por leitores de tela.
 * - Abaixo de 900px os links viram um painel acessível: botão com `aria-expanded`/`aria-controls`,
 *   fecha com Escape e ao escolher um destino.
 * - Fica fora do SmoothScroll (ver App.tsx) para continuar fixa durante a rolagem suave.
 */
import { useEffect, useState } from 'react'
import { NAV_CTA, NAV_ITEMS } from '../../data/site'
import { useActiveSection } from '../../hooks/useActiveSection'
import { ArrowUpRight, Close, Menu } from '../ui/Icons'
import './navbar.css'

/** Ids observados pela navbar. Constante de módulo para manter a mesma referência entre renderizações. */
const SECTION_IDS = NAV_ITEMS.map((item) => item.id)

/** Distância de rolagem (px) a partir da qual a barra ganha fundo. */
const SOLID_AFTER = 24

export function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const active = useActiveSection(SECTION_IDS)
  const close = () => setOpen(false)

  // Fundo sólido ao rolar. O ScrollSmoother mantém a rolagem nativa do documento, então window.scrollY vale.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > SOLID_AFTER)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Escape fecha o menu mobile (só escuta enquanto ele está aberto).
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header className={`nav ${scrolled || open ? 'nav--solid' : ''}`}>
      <div className="nav__bar container">
        <a href="#inicio" className="nav__logo" aria-label="Mandacaru, estúdio de criação: início">
          <img src="/marca/monograma.png" alt="" width="34" height="34" />
          <span className="nav__word" aria-hidden="true">
            Mandacaru <em className="accent">estúdio de criação</em>
          </span>
        </a>

        {/* Desktop: links em linha */}
        <nav aria-label="Navegação principal" className="nav__links">
          <ul>
            {NAV_ITEMS.map((item) => {
              const isActive = active === item.id
              return (
                <li key={item.id}>
                  <a href={`#${item.id}`} aria-current={isActive ? 'true' : undefined} className={isActive ? 'is-active' : ''}>
                    {item.label}
                  </a>
                </li>
              )
            })}
          </ul>
        </nav>

        <a href={`#${NAV_CTA.id}`} className="btn nav__cta">
          {NAV_CTA.label} <ArrowUpRight />
        </a>

        {/* Mobile/tablet: botão que abre o painel */}
        <button
          type="button"
          className="nav__toggle"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="menu-mobile"
          aria-label={open ? 'Fechar menu' : 'Abrir menu'}
        >
          {open ? <Close /> : <Menu />}
        </button>
      </div>

      {open && (
        <nav id="menu-mobile" aria-label="Navegação principal (menu)" className="nav__panel container">
          <ul>
            {NAV_ITEMS.map((item) => (
              <li key={item.id}>
                <a href={`#${item.id}`} onClick={close} aria-current={active === item.id ? 'true' : undefined}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <a href={`#${NAV_CTA.id}`} onClick={close} className="btn">
            {NAV_CTA.label} <ArrowUpRight />
          </a>
        </nav>
      )}
    </header>
  )
}
