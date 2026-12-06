/**
 * Rolagem suave do site inteiro (GSAP ScrollSmoother).
 *
 * Quando liga:
 * - Só com mouse/trackpad (MEDIA.finePointer) e sem "reduzir movimento".
 * - No toque a rolagem continua nativa: é a mais fluida e previsível no celular.
 *
 * O que faz:
 * - Suaviza a rolagem (`smooth`), mantendo a barra de rolagem e a posição nativas do documento
 *   (window.scrollY, IntersectionObserver e ScrollTrigger continuam funcionando).
 * - Habilita `effects`: `data-speed` e `data-lag` em qualquer elemento criam profundidade (parallax).
 * - Faz os links de âncora (#secao) deslizarem até o destino, descontando a navbar.
 *
 * Elementos fixos (navbar, "pular para o conteúdo") precisam ficar FORA deste wrapper.
 */
import type { ReactNode } from 'react'
import { gsap, MEDIA, ScrollSmoother, useGSAP } from '../../lib/gsap'

/** Altura da navbar fixa (px): as âncoras param logo abaixo dela. Manter igual a scroll-padding-top em styles/base.css. */
const NAV_OFFSET = 72

/** Intensidade da suavização (segundos para alcançar a posição real). 1–1.2 é sutil sem parecer lento. */
const SMOOTHNESS = 1.1

interface SmoothScrollProps {
  children: ReactNode
}

export function SmoothScroll({ children }: SmoothScrollProps) {
  return (
    <div id="smooth-wrapper">
      <div id="smooth-content">
        <SmootherEngine />
        {children}
      </div>
    </div>
  )
}

/**
 * Cria o ScrollSmoother. Fica como primeiro filho do conteúdo de propósito: assim roda antes dos
 * ScrollTriggers das seções (o React executa os efeitos na ordem da árvore), que já nascem sabendo do smoother.
 */
function SmootherEngine() {
  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add(`${MEDIA.motion} and ${MEDIA.finePointer}`, () => {
      const smoother = ScrollSmoother.create({
        wrapper: '#smooth-wrapper',
        content: '#smooth-content',
        smooth: SMOOTHNESS,
        effects: true,
        smoothTouch: false,
      })
      document.documentElement.classList.add('has-smoother')

      // Âncoras: deslizar pela rolagem suave em vez do salto nativo.
      // Um único listener no documento (delegação) cobre todos os links, inclusive os que montarem depois.
      // Cliques com modificador (nova aba etc.) seguem o comportamento padrão do navegador.
      const onClick = (e: MouseEvent) => {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
        const link = (e.target as Element | null)?.closest?.('a[href^="#"]') as HTMLAnchorElement | null
        const id = link?.getAttribute('href')?.slice(1)
        const target = id ? document.getElementById(id) : null
        if (!target) return
        e.preventDefault()
        smoother.scrollTo(target, true, `top ${NAV_OFFSET}px`)
        history.replaceState(null, '', `#${id}`) // atualiza o endereço sem criar entrada extra no histórico
      }
      document.addEventListener('click', onClick)

      // Entrou com #secao no endereço: vai até lá depois do primeiro layout (sem animação)
      const initial = location.hash.slice(1)
      const start = initial ? document.getElementById(initial) : null
      if (start) requestAnimationFrame(() => smoother.scrollTo(start, false, `top ${NAV_OFFSET}px`))

      // Limpeza: roda ao desmontar ou quando a media query deixa de casar (ex.: ligou "reduzir movimento")
      return () => {
        document.removeEventListener('click', onClick)
        document.documentElement.classList.remove('has-smoother')
        smoother.kill()
      }
    })
    return () => mm.revert()
  })
  return null
}
