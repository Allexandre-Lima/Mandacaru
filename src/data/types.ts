/**
 * Tipos do conteúdo do site. Os dados em si ficam em `site.ts`.
 * Os status são estágios honestos (sem percentuais), conforme o Documento Mestre.
 */

/** Estágio de uma habilidade. Define o estilo do anel: sólido, tracejado ou pontilhado. */
export type SkillStatus = 'pratico' | 'desenvolvimento' | 'aprendizado'
/** Situação de um serviço oferecido. */
export type ServiceStatus = 'disponivel' | 'desenvolvimento' | 'estruturacao'
/** Situação de um projeto do portfólio. */
export type ProjectStatus = 'concluido' | 'publicado' | 'desenvolvimento' | 'experimental' | 'conceito'

/** Ícones funcionais de reserva para ferramentas sem logotipo (ver ToolIcon). */
export type Glyph = 'code' | 'video' | 'palette'
/** Ícones próprios para competências que não são uma ferramenta (ver SkillGlyph). */
export type SkillGlyph = 'responsive' | 'sparkles' | 'prompt' | 'assist' | 'agents' | 'link' | 'api' | 'scene'

/**
 * Referência a um ícone. Ordem de uso: `src` ou `devicon`; se falhar, `glyph`; sem nada, monograma.
 */
export interface IconRef {
  /** Caminho dentro do Devicon, por exemplo `'html5/html5-original'`. */
  devicon?: string
  /** Arquivo local em /public, por exemplo `'/icons/claude.svg'`. */
  src?: string
  /** Ícone funcional (não é logotipo) usado quando não há logotipo oficial disponível. */
  glyph?: Glyph
  /** Logotipo preto (GitHub, Vercel): na seção escura vira branco em vez de colorido. */
  mono?: boolean
}

/** Ferramenta usada no dia a dia (seção Habilidades → Ferramentas e chips dos Serviços). */
export interface Tool {
  name: string
  icon?: IconRef
  /** Uso real da ferramenta (do documento mestre). */
  use?: string
}

/** Competência exibida no Arsenal (seção Habilidades). */
export interface Skill {
  name: string
  icon?: IconRef
  /** Ícone próprio para competências sem logotipo. */
  glyph?: SkillGlyph
  status: SkillStatus
}

/** Grupo numerado de competências (01 Base de desenvolvimento, 02…). */
export interface SkillGroup {
  name: string
  description: string
  skills: Skill[]
}

/** Frente de serviço exibida na travessia horizontal (seção Serviços). */
export interface Service {
  /** Também escolhe o ícone (ServiceIcon). */
  id: 'web' | 'vibe' | 'ia' | 'games' | 'design'
  title: string
  text: string
  status: ServiceStatus
}

/** Projeto do portfólio (seção Projetos). Campos opcionais só aparecem se preenchidos. */
export interface Project {
  id: string
  name: string
  category: string
  summary: string
  status: ProjectStatus
  problem?: string
  solution?: string
  tech?: string[]
  /** Mockup/imagem real em /public (ex.: '/projetos/radar.webp'). */
  image?: string
  demoUrl?: string
  /** Somente se o repositório for público. */
  repoUrl?: string
}

/** Fase do processo de trabalho (seção Processo), nomeada pelas partes da árvore. */
export interface Phase {
  /** Parte da árvore: Raízes, Tronco, Galhos, Frutos. */
  tree: string
  /** Verbo da fase: Entender, Planejar… */
  title: string
  text: string
  /** O que o cliente faz nesta fase. */
  you: string
  /** O que o cliente recebe ao fim da fase. */
  deliver: string
  /** Prazo típico, em texto. */
  time: string
}

/** Fato curto da faixa do Sobre (ex.: "Curitiba" / "Sede no Paraná"). */
export interface Fact {
  /** Parte da árvore que o fato representa (identidade Yggdrasil). */
  tree: string
  /** Ícone de traço desenhado na célula. */
  glyph: 'roots' | 'trunk' | 'branches' | 'fruit'
  big: string
  small: string
}

/** Pergunta frequente (vira seção visível e FAQPage no JSON-LD). */
export interface FaqItem {
  q: string
  a: string
}
