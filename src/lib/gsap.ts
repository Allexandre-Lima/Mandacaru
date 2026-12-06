/**
 * Ponto único do GSAP no site.
 *
 * - Registra os plugins uma única vez (ScrollTrigger, ScrollSmoother, SplitText, ScrambleText, DrawSVG, MotionPath e o hook useGSAP).
 * - Todo componente importa `gsap`, os plugins e `useGSAP` DESTE arquivo, nunca direto de 'gsap',
 *   para garantir que o registro aconteceu antes do primeiro uso.
 * - GSAP 3.13+ e todos os plugins são gratuitos, inclusive para uso comercial.
 *
 * Diretrizes de movimento seguidas no projeto (GSAP + Emil Kowalski):
 * - Animações nascem dentro de useGSAP (limpeza automática) e com `scope` no componente.
 * - Movimento só com `prefers-reduced-motion: no-preference`; com movimento reduzido, apenas opacidade.
 * - Efeitos que dependem de cursor (ímã, parallax, rolagem suave) só com ponteiro fino.
 */
import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin'
import { MotionPathPlugin } from 'gsap/MotionPathPlugin'
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin'
import { ScrollSmoother } from 'gsap/ScrollSmoother'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'

gsap.registerPlugin(useGSAP, ScrollTrigger, ScrollSmoother, SplitText, ScrambleTextPlugin, DrawSVGPlugin, MotionPathPlugin)

/**
 * Media queries usadas com `gsap.matchMedia()` e `useMediaQuery()`.
 * Centralizadas aqui para que a regra "quando animar" seja a mesma no site inteiro.
 */
export const MEDIA = {
  /** O usuário não pediu menos movimento: animações completas liberadas. */
  motion: '(prefers-reduced-motion: no-preference)',
  /** O usuário pediu menos movimento: só trocas de opacidade, sem deslocamento. */
  reduce: '(prefers-reduced-motion: reduce)',
  /** Mouse ou trackpad (há hover real): ímã, parallax e rolagem suave. */
  finePointer: '(hover: hover) and (pointer: fine)',
} as const

/** Caracteres usados no efeito de "decodificação" de texto (identidade de código da marca). */
export const SCRAMBLE_CHARS = '01<>/{}[]_#$%&*+=~'

export { gsap, ScrollSmoother, ScrollTrigger, SplitText, useGSAP }
