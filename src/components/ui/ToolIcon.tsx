import { useState } from 'react'
import type { Glyph, IconRef } from '../../data/types'

/** CDN oficial do Devicon (logotipos de tecnologias). `icon.devicon` é o caminho dentro dele. */
const CDN = 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons'

/** Monograma de reserva: iniciais de nomes compostos ("Google Flow" → "GF") ou as 2 primeiras letras. */
const initials = (name: string) => {
  const words = name.split(/[\s-]+/).filter(Boolean)
  return (words.length > 1 ? words.map((w) => w[0]).join('') : name).slice(0, 2).toUpperCase()
}

/** Ícones funcionais (não são logotipos) para ferramentas sem logotipo disponível. */
const GLYPHS: Record<Glyph, JSX.Element> = {
  code: <path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 5l-4 14" />,
  video: (
    <>
      <rect x="2" y="6" width="14" height="12" rx="2" />
      <path d="m22 8-6 4 6 4z" />
    </>
  ),
  palette: (
    <>
      <path d="M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z" />
      <circle cx="13.5" cy="6.5" r=".5" />
      <circle cx="17.5" cy="10.5" r=".5" />
      <circle cx="6.5" cy="12.5" r=".5" />
      <circle cx="8.5" cy="7.5" r=".5" />
    </>
  ),
}

interface ToolIconProps {
  /** Nome da ferramenta (gera o monograma de reserva). */
  name: string
  icon?: IconRef
  /** Lado do ícone em px. */
  size?: number
  /** "silhouette": logotipo todo branco (seção escura). "color": cores originais. */
  variant?: 'color' | 'silhouette'
  /** Sem o quadrado de fundo nos ícones de reserva (herda a cor do texto). */
  bare?: boolean
}

/**
 * Logotipo de uma ferramenta, com reserva em cascata:
 * 1. arquivo local (`icon.src`) ou Devicon (`icon.devicon`);
 * 2. se não houver ou falhar ao carregar, um ícone funcional (`icon.glyph`);
 * 3. por último, um monograma com as iniciais.
 * Nunca desenha um logotipo inventado. Decorativo: o nome aparece em texto ao lado.
 */
export function ToolIcon({ name, icon, size = 36, variant = 'color', bare = false }: ToolIconProps) {
  const [failed, setFailed] = useState(false)
  const url = icon?.src ?? (icon?.devicon ? `${CDN}/${icon.devicon}.svg` : undefined)

  if (url && !failed) {
    // Silhueta branca na seção escura; logotipos pretos (mono) também viram brancos quando sem fundo
    const sil = variant === 'silhouette' || (icon?.mono && bare)
    return <img src={url} alt="" width={size} height={size} loading="lazy" decoding="async" onError={() => setFailed(true)} className={`tool-img ${sil ? 'tool-img--sil' : ''}`} />
  }
  if (icon?.glyph) {
    const svg = (
      <svg width={bare ? size : size * 0.58} height={bare ? size : size * 0.58} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {GLYPHS[icon.glyph]}
      </svg>
    )
    return bare ? svg : (
      <span className="tool-mono tool-glyph" style={{ width: size, height: size }} aria-hidden="true">
        {svg}
      </span>
    )
  }
  return (
    <span className={bare ? 'tool-initials' : 'tool-mono'} style={{ width: size, height: size, fontSize: size * 0.36 }} aria-hidden="true">
      {initials(name)}
    </span>
  )
}
