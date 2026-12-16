import { MEDIA } from '../lib/gsap'
import { useMediaQuery } from './useMediaQuery'

/**
 * Hoje sempre `false`: o site mantém as animações ativas (ver MEDIA.reduce em src/lib/gsap.ts).
 * Se MEDIA.reduce voltar a seguir o sistema, o site troca deslocamentos por opacidade e mantém a lanterna parada no rosto.
 */
export function useReducedMotion(): boolean {
  return useMediaQuery(MEDIA.reduce)
}
