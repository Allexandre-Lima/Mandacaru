import { useEffect, useLayoutEffect, useState } from 'react'

/** useLayoutEffect no navegador (antes da pintura), useEffect no servidor (onde layout effect não roda). */
const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

/**
 * Acompanha uma media query CSS e devolve se ela casa agora.
 * Reage a mudanças em tempo real (girar o tablet, redimensionar a janela, ligar "reduzir movimento").
 *
 * @param query Media query no formato CSS, por exemplo `'(min-width: 901px)'`.
 * @returns `true` enquanto a query casar.
 *
 * Começa sempre em `false` (igual ao HTML pré-renderizado no build, evitando diferença na hidratação)
 * e corrige antes da primeira pintura, então não há "pulo" visível.
 *
 * @example
 * const isDesktop = useMediaQuery('(min-width: 901px)')
 */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false)

  useIsomorphicLayoutEffect(() => {
    const mq = window.matchMedia(query)
    const update = () => setMatches(mq.matches)
    update() // valor real assim que o componente monta
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [query])

  return matches
}
