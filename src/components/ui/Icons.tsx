/**
 * Ícones de interface em SVG inline (sem dependência externa).
 *
 * Convenções:
 * - Traço único que herda a cor do texto (`currentColor`), então seguem o tema de cada seção.
 * - Sempre `aria-hidden`: são decorativos. O texto acessível fica no link/botão que os contém.
 */

interface IconProps {
  className?: string
}

/** Atributos comuns de traço dos ícones de interface. */
const base = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

export const ArrowUpRight = ({ className }: IconProps) => (
  <svg className={className} width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" {...base}>
    <path d="M4.5 11.5 11.5 4.5M5.5 4.5h6v6" />
  </svg>
)
export const ArrowRight = ({ className }: IconProps) => (
  <svg className={className} width="18" height="18" viewBox="0 0 16 16" aria-hidden="true" {...base}>
    <path d="M2 8h11M9 3.5 13.5 8 9 12.5" />
  </svg>
)
export const Play = ({ className }: IconProps) => (
  <svg className={className} width="26" height="26" viewBox="0 0 16 16" aria-hidden="true">
    <path d="M3 1.5v13l11-6.5z" fill="currentColor" />
  </svg>
)
export const Menu = ({ className }: IconProps) => (
  <svg className={className} width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" {...base}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </svg>
)
export const Close = ({ className }: IconProps) => (
  <svg className={className} width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" {...base}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
)
/** Ícone de cada frente de serviço (o id é o mesmo de Service['id']). */
export const ServiceIcon = ({ id }: { id: 'web' | 'games' | 'vibe' | 'ia' | 'design' }) => {
  const paths = {
    web: <><rect x="3" y="4" width="18" height="12" rx="1" /><path d="M8 20h8M12 16v4" /></>,
    games: <><rect x="2" y="7" width="20" height="11" rx="5" /><path d="M7 10v5M4.5 12.5h5" /><circle cx="16" cy="11" r=".8" /><circle cx="18" cy="14" r=".8" /></>,
    vibe: <path d="M8 7 3 12l5 5M16 7l5 5-5 5M14 5l-4 14" />,
    design: <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />,
    ia: <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18" />,
  }
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true" {...base}>
      {paths[id]}
    </svg>
  )
}

export const ChevronLeft = ({ className }: IconProps) => (
  <svg className={className} width="18" height="18" viewBox="0 0 16 16" aria-hidden="true" {...base}>
    <path d="M10 3 5 8l5 5" />
  </svg>
)
export const ChevronRight = ({ className }: IconProps) => (
  <svg className={className} width="18" height="18" viewBox="0 0 16 16" aria-hidden="true" {...base}>
    <path d="m6 3 5 5-5 5" />
  </svg>
)

/** Traço um pouco mais fino para os ícones maiores da faixa de frentes (StatsBand). */
const pb = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
/** Ícones das frentes da marca na faixa "Forja" (StatsBand). */
export const PillarIcon = ({ name }: { name: 'code' | 'rocket' | 'nodes' | 'gamepad' }) => {
  const d = {
    code: <path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" />,
    rocket: (
      <>
        <path d="M12 3c3.5 2 5.5 5.5 5 10l-3 3h-4l-3-3c-.5-4.5 1.5-8 5-10z" />
        <circle cx="12" cy="9.5" r="1.6" />
        <path d="M7.5 14 4 17l3 .5M16.5 14 20 17l-3 .5M10.5 19.5 12 22l1.5-2.5" />
      </>
    ),
    nodes: (
      <>
        <circle cx="12" cy="12" r="2.6" />
        <circle cx="5" cy="5.5" r="1.8" />
        <circle cx="19" cy="5.5" r="1.8" />
        <circle cx="5" cy="18.5" r="1.8" />
        <circle cx="19" cy="18.5" r="1.8" />
        <path d="M6.4 6.8l3.6 3.4M17.6 6.8l-3.6 3.4M6.4 17.2l3.6-3.4M17.6 17.2l-3.6-3.4" />
      </>
    ),
    gamepad: (
      <>
        <path d="M6.5 7h11A4.5 4.5 0 0 1 22 11.5v1.2a3.3 3.3 0 0 1-6 1.9l-.6-1H8.6l-.6 1a3.3 3.3 0 0 1-6-1.9v-1.2A4.5 4.5 0 0 1 6.5 7z" />
        <path d="M7 10v3M5.5 11.5h3" />
        <circle cx="16" cy="10.6" r=".7" />
        <circle cx="18" cy="12.4" r=".7" />
      </>
    ),
  }
  return (
    <svg width="34" height="34" viewBox="0 0 24 24" aria-hidden="true" {...pb}>
      {d[name]}
    </svg>
  )
}
