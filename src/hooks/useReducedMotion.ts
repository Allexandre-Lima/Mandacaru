import { MEDIA } from '../lib/gsap'
import { useMediaQuery } from './useMediaQuery'

/**
 * `true` quando o sistema do usuário pede menos movimento (Acessibilidade → Reduzir movimento).
 * Nesse modo o site troca deslocamentos por opacidade e mantém a lanterna parada no rosto.
 */
export function useReducedMotion(): boolean {
  return useMediaQuery(MEDIA.reduce)
}
