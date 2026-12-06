import { useRef, useState, type CSSProperties } from 'react'
import { SKILL_GROUPS, SKILL_STATUS_LABEL, TOOLS, TOOL_ORDER } from '../../data/site'
import type { IconRef, SkillGlyph as GlyphName, SkillStatus } from '../../data/types'
import { useLitProximity } from '../../hooks/useLitProximity'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { Reveal } from '../ui/Reveal'
import { ScrambleText } from '../ui/ScrambleText'
import { SkillGlyph } from '../ui/SkillGlyph'
import { ToolIcon } from '../ui/ToolIcon'

/** Um item do Arsenal: habilidade (tem `status`) ou ferramenta (tem `note`, o uso real). */
interface Stop {
  key: string
  name: string
  icon?: IconRef
  glyph?: GlyphName
  status?: SkillStatus
  note?: string
}

interface StopGroup {
  name: string
  description: string
  stops: Stop[]
}

/** Grupos exibidos: os de SKILL_GROUPS e, por último, as ferramentas. Calculado uma vez (dados estáticos). */
const GROUPS: StopGroup[] = [
  ...SKILL_GROUPS.map((g) => ({
    name: g.name,
    description: g.description,
    stops: g.skills.map<Stop>((s) => ({ key: s.name, name: s.name, icon: s.icon, glyph: s.glyph, status: s.status })),
  })),
  {
    name: 'Ferramentas',
    description: 'O que já faz parte do dia a dia de trabalho.',
    stops: TOOL_ORDER.map((id) => ({ key: id, name: TOOLS[id].name, icon: TOOLS[id].icon, note: TOOLS[id].use })),
  },
]

/** Tamanho dos ícones do Arsenal (px). */
const ICON_SIZE = 44

/** Formata 1 → "01". */
const pad = (n: number) => String(n).padStart(2, '0')

/**
 * Pequenas variações por posição (inclinação, deslocamento vertical e atraso da flutuação),
 * para os ícones parecerem soltos e não uma grade rígida. Determinístico: igual a cada renderização.
 */
const scatter = (i: number) =>
  ({
    '--tilt': `${i % 2 ? 3 : -3}deg`,
    '--off': `${i % 3 === 1 ? 14 : i % 3 === 2 ? -8 : 0}px`,
    '--delay': `${(i * 0.37).toFixed(2)}s`,
  }) as CSSProperties

/** Legenda de um item: nome + estágio (habilidade) ou nome + uso (ferramenta). */
const describe = (s: Stop) => (s.status ? `${s.name} · ${SKILL_STATUS_LABEL[s.status]}` : s.note ? `${s.name} · ${s.note}` : s.name)

/** Anel em volta do ícone: o traço (sólido, tracejado, pontilhado) indica o estágio. */
function Ring({ status }: { status?: SkillStatus }) {
  return (
    <svg className="stop__ring" data-status={status ?? 'tool'} viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="46" />
    </svg>
  )
}

/**
 * Arsenal (seção Habilidades): ícones soltos, sem cartões.
 *
 * - Em penumbra são silhuetas; a lanterna do cursor os acende (useLitProximity grava --lit em cada um).
 * - O anel indica o estágio (sólido = Prático, tracejado = Em desenvolvimento, pontilhado = Em aprendizado).
 * - Passar o mouse ou focar com o teclado "decodifica" a legenda do item.
 * - Acessibilidade: cada item é um <button> focável; o estágio é lido pelo texto sr-only,
 *   e a legenda animada fica oculta para leitores de tela (evita anunciar caracteres aleatórios).
 * - Toque e movimento reduzido: tudo aceso desde o início.
 */
export function Skills() {
  const rootRef = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  useLitProximity(rootRef, reduced)

  return (
    <section id="habilidades" ref={rootRef} className="arsenal">
      <div className="arsenal__bg" aria-hidden="true" />
      <div className="container arsenal__inner">
        <Reveal className="arsenal__head">
          <span className="arsenal__kicker">Arsenal</span>
          <h2 className="display">
            Habilidades e <em>ferramentas</em>
          </h2>
          <ul className="legend legend--dark" aria-label="Legenda dos anéis">
            {(Object.keys(SKILL_STATUS_LABEL) as SkillStatus[]).map((k) => (
              <li key={k}>
                <svg viewBox="0 0 100 100" className="legend__ring" data-status={k} aria-hidden="true">
                  <circle cx="50" cy="50" r="40" />
                </svg>
                {SKILL_STATUS_LABEL[k]}
              </li>
            ))}
          </ul>
        </Reveal>

        {GROUPS.map((group, gi) => (
          <Group key={group.name} index={gi} group={group} reducedMotion={reduced} />
        ))}
      </div>
    </section>
  )
}

interface GroupProps {
  /** Posição do grupo (vira o número 01, 02…). */
  index: number
  group: StopGroup
  reducedMotion: boolean
}

/** Um grupo numerado do Arsenal, com a sua própria legenda. */
function Group({ index, group, reducedMotion }: GroupProps) {
  const { name, description, stops } = group
  const [caption, setCaption] = useState('')
  const clear = () => setCaption('')

  return (
    <Reveal className="agroup">
      <div className="agroup__label">
        <span className="agroup__idx display" aria-hidden="true">
          {pad(index + 1)}
        </span>
        <h3>{name}</h3>
        <p>{description}</p>
      </div>

      <div className="agroup__body">
        <ul className="agroup__list">
          {stops.map((s, i) => (
            <li key={s.key} style={scatter(i)}>
              <button
                type="button"
                className="stop"
                data-stop
                style={{ '--lit': 1 } as CSSProperties}
                onMouseEnter={() => setCaption(describe(s))}
                onFocus={() => setCaption(describe(s))}
                onMouseLeave={clear}
                onBlur={clear}
              >
                <Ring status={s.status} />
                <span className="stop__icon">
                  <span className="stop__layer stop__layer--base">
                    {s.glyph ? <SkillGlyph name={s.glyph} size={ICON_SIZE} /> : <ToolIcon name={s.name} icon={s.icon} size={ICON_SIZE} variant="silhouette" bare />}
                  </span>
                  <span className="stop__layer stop__layer--lit">
                    {s.glyph ? <SkillGlyph name={s.glyph} size={ICON_SIZE} /> : <ToolIcon name={s.name} icon={s.icon} size={ICON_SIZE} bare />}
                  </span>
                </span>
                <span className="stop__name">{s.name}</span>
                <span className="sr-only">{s.status ? SKILL_STATUS_LABEL[s.status] : s.note}</span>
              </button>
            </li>
          ))}
        </ul>
        {/* Legenda visual; o mesmo conteúdo já é lido pelo sr-only de cada botão */}
        <p className="agroup__caption" aria-hidden="true">
          {caption ? <ScrambleText key={caption} text={caption} duration={420} reducedMotion={reducedMotion} /> : '\u00A0'}
        </p>
      </div>
    </Reveal>
  )
}
