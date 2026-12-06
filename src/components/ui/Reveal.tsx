import { useEffect, useRef, type CSSProperties, type ElementType, type ReactNode } from 'react'

interface RevealProps {
  children: ReactNode
  className?: string
  /** Atraso em segundos, para escalonar itens vizinhos. */
  delay?: number
  /** Elemento renderizado (padrão: div). Use "li" dentro de listas para manter o HTML válido. */
  as?: ElementType
}

/**
 * Revela o conteúdo uma única vez ao entrar na tela (opacidade + deslocamento, via classe `.is-in`).
 *
 * - Usa IntersectionObserver: barato, sem laço de rolagem e independente do GSAP.
 *   Para entradas simples isso basta; o GSAP fica reservado para coreografias (hero, Serviços).
 * - O atraso vai na variável CSS `--d`, lida pela transição em base.css.
 * - Com prefers-reduced-motion, o CSS mostra tudo sem deslocamento.
 *
 * @example
 * <Reveal as="li" delay={0.08}>…</Reveal>
 */
export function Reveal({ children, className = '', delay = 0, as: Tag = 'div' }: RevealProps) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    // threshold 15% + margem inferior: só revela quando o elemento já entrou de fato na tela
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add('is-in')
          io.disconnect()
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -6% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <Tag ref={ref} className={`reveal ${className}`} style={{ '--d': `${delay}s` } as CSSProperties}>
      {children}
    </Tag>
  )
}
