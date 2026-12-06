import type { SkillGlyph as Name } from '../../data/types'

/** Desenhos (viewBox 24×24) das competências que não têm logotipo oficial. */

const PATHS: Record<Name, JSX.Element> = {
  responsive: (
    <>
      <rect x="2" y="5" width="14" height="10" rx="1.5" />
      <path d="M6 19h6M9 15v4" />
      <rect x="17.5" y="9" width="4.5" height="10" rx="1" />
    </>
  ),
  sparkles: (
    <>
      <path d="M11 3l1.9 5L18 10l-5.1 1.9L11 17l-1.9-5.1L4 10l5.1-2z" />
      <path d="M19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z" />
    </>
  ),
  prompt: (
    <>
      <path d="M4 5h16v11H9.5L5 20v-4H4z" />
      <path d="M8 9.5l2.2 1.6L8 12.7M12.5 13h3.2" />
    </>
  ),
  assist: (
    <>
      <path d="M7 8 3 12l4 4M17 8l4 4-4 4" />
      <path d="M12 3.5l.9 2.4 2.4.9-2.4.9-.9 2.4-.9-2.4-2.4-.9 2.4-.9z" />
      <path d="M12 14.5v6" />
    </>
  ),
  agents: (
    <>
      <circle cx="12" cy="12" r="2.6" />
      <circle cx="5" cy="5.5" r="1.8" />
      <circle cx="19" cy="5.5" r="1.8" />
      <circle cx="5" cy="18.5" r="1.8" />
      <circle cx="19" cy="18.5" r="1.8" />
      <path d="M6.4 6.8l3.6 3.4M17.6 6.8l-3.6 3.4M6.4 17.2l3.6-3.4M17.6 17.2l-3.6-3.4" />
    </>
  ),
  link: (
    <>
      <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" />
      <path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
    </>
  ),
  api: (
    <>
      <path d="M8 3v4M16 3v4M6 7h12v4a6 6 0 0 1-12 0z" />
      <path d="M12 17v4" />
    </>
  ),
  scene: (
    <>
      <rect x="9" y="3" width="6" height="4" rx="1" />
      <rect x="2.5" y="15" width="6" height="4.5" rx="1" />
      <rect x="15.5" y="15" width="6" height="4.5" rx="1" />
      <path d="M12 7v4M5.5 15v-4h13v4" />
    </>
  ),
}

interface SkillGlyphProps {
  name: Name
  /** Lado do ícone em px. */
  size?: number
}

/** Ícones próprios para competências sem logotipo: traço único, herdam a cor do texto. Decorativos. */
export function SkillGlyph({ name, size = 40 }: SkillGlyphProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {PATHS[name]}
    </svg>
  )
}
