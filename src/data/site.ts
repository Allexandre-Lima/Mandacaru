import type { FaqItem, Fact, Phase, Project, ProjectStatus, Service, ServiceStatus, SkillGroup, SkillStatus, Tool } from './types'

/**
 * ÚNICO lugar para o conteúdo do site (fonte: Documento Mestre; marca Yggdrasil).
 * Para mudar textos, projetos, serviços ou contatos, edite só este arquivo: os componentes leem daqui.
 *
 * Regras de conteúdo:
 * - nenhuma competência sem evidência;
 * - sem percentuais (os estágios são Prático, Em desenvolvimento e Em aprendizado);
 * - projetos operacionais (Radar O.S., Controle de Leitos) só entram com autorização.
 */

/** Mostra marcadores "[ e-mail ]" etc. onde falta contato. Mude para `false` antes de publicar. */
export const SHOW_PLACEHOLDERS = true

/** Links da navbar. `id` precisa existir como id de uma <section> na página. */
export const NAV_ITEMS = [
  { id: 'inicio', label: 'Início' },
  { id: 'sobre', label: 'Sobre' },
  { id: 'projetos', label: 'Projetos' },
  { id: 'servicos', label: 'Serviços' },
  { id: 'habilidades', label: 'Habilidades' },
  { id: 'processo', label: 'Processo' },
  { id: 'contato', label: 'Contato' },
] as const

/** Botão de destaque da navbar. */
export const NAV_CTA = { id: 'contato', label: 'Iniciar projeto' } as const

/** Abertura. `title` é uma linha por item; a 2ª linha sai em dourado. */
export const HERO = {
  eyebrow: 'Digital Creative Studio',
  title: ['Criatividade', 'digital com', 'raízes.'],
  lead: 'Sites, aplicações e automações com IA que colocam o seu negócio no mercado digital. Do pequeno ao grande, em todo o Brasil.',
  cta: { label: 'Ver projetos', href: '#projetos' },
  stampText: 'Digital Creative Studio',
  side: ['De Curitiba', 'para o Brasil'],
}

/** Frentes da faixa "Forja" (StatsBand). `icon` escolhe o PillarIcon. */
export const PILLARS = [
  { big: 'Web', text: 'Sites e front-end', icon: 'code' },
  { big: 'Vibe', text: 'Vibe coding e protótipos', icon: 'rocket' },
  { big: 'IA', text: 'Automação e agentes', icon: 'nodes' },
  { big: 'Games', text: 'Jogos 2D em desenvolvimento', icon: 'gamepad' },
] as const

/** Texto que corre no letreiro da faixa "Forja". */
export const TICKER = 'Digital Creative Studio'

/* ------------------------------------------------------------------ */
/* Ferramentas (aplicação conforme o documento mestre)                 */
/* ------------------------------------------------------------------ */
/** Ferramentas, por id. Os ids são usados em TOOL_ORDER (seção Habilidades e ferramentas). */
export const TOOLS: Record<string, Tool> = {
  html5: { name: 'HTML5', icon: { src: '/icons/html5.svg' } },
  react: { name: 'React', icon: { src: '/icons/react.svg' } },
  vue: { name: 'Vue', icon: { src: '/icons/vue.svg' } },
  css3: { name: 'CSS3', icon: { src: '/icons/css3.svg', glyph: 'code' } },
  javascript: { name: 'JavaScript', icon: { src: '/icons/javascript.svg' } },
  git: { name: 'Git', icon: { src: '/icons/git.svg' } },
  github: { name: 'GitHub', icon: { src: '/icons/github.svg', mono: true }, use: 'Repositórios e versionamento' },
  vscode: { name: 'VS Code', icon: { src: '/icons/vscode.svg', glyph: 'code' }, use: 'Desenvolvimento' },
  godot: { name: 'Godot', icon: { src: '/icons/godot.svg' }, use: 'Desenvolvimento de jogos' },
  n8n: { name: 'n8n', icon: { src: '/icons/n8n.svg' }, use: 'Automação de processos' },
  claude: { name: 'Claude', icon: { src: '/icons/claude.svg' }, use: 'Assistência em desenvolvimento e planejamento' },
  // Google Flow não tem logotipo no Devicon: usa o ícone de vídeo. Para o símbolo oficial, salve-o em public/icons e adicione `src`.
  flow: { name: 'Google Flow', icon: { glyph: 'video' }, use: 'Geração de vídeos e motion' },
  canva: { name: 'Canva', icon: { src: '/icons/canva.svg', glyph: 'palette' }, use: 'Materiais gráficos e apresentações' },
  vercel: { name: 'Vercel', icon: { src: '/icons/vercel.svg', mono: true }, use: 'Hospedagem e deploy de aplicações' },
  hostinger: { name: 'Hostinger', icon: { src: '/icons/hostinger.svg' }, use: 'Hospedagem e infraestrutura' },
  chatgpt: { name: 'ChatGPT', icon: { src: '/icons/chatgpt.svg' }, use: 'Pesquisa, planejamento e desenvolvimento assistido por IA' },
}

/** Ordem em que as ferramentas aparecem na seção Habilidades. */
export const TOOL_ORDER = ['github', 'vscode', 'godot', 'n8n', 'claude', 'chatgpt', 'flow', 'canva', 'vercel', 'hostinger']

/* ------------------------------------------------------------------ */
/* Serviços                                                            */
/* ------------------------------------------------------------------ */
/** Frentes de serviço, na ordem da travessia. Cada `id` define o ícone. */
export const SERVICES: Service[] = [
  {
    id: 'web',
    title: 'Sites e front-end',
    text: 'Sites institucionais, landing pages, portfólios e interfaces responsivas, com animações, interações e SEO básico.',
    status: 'disponivel',
  },
  {
    id: 'vibe',
    title: 'Vibe coding e protótipos',
    text: 'Ideias viram protótipos funcionais e ferramentas sob medida. A IA acelera, a validação técnica continua humana.',
    status: 'disponivel',
  },
  {
    id: 'ia',
    title: 'IA e automação',
    text: 'Fluxos automatizados com n8n, integrações entre plataformas, assistentes e agentes para tirar tarefas repetitivas da rotina.',
    status: 'desenvolvimento',
  },
  {
    id: 'games',
    title: 'Jogos 2D',
    text: 'Mecânicas, personagens, interfaces e projetos autorais, com Godot Engine.',
    status: 'desenvolvimento',
  },
  {
    id: 'design',
    title: 'Design e conteúdo digital',
    text: 'Artes comerciais, materiais digitais, apresentações e animações para sites e marcas.',
    status: 'estruturacao',
  },
]

/** Rótulos exibidos para cada status de serviço (o TypeScript exige um para cada status). */
export const SERVICE_STATUS_LABEL = {
  disponivel: 'Disponível',
  desenvolvimento: 'Em desenvolvimento',
  estruturacao: 'Em estruturação',
} as const satisfies Record<ServiceStatus, string>

/* ------------------------------------------------------------------ */
/* Projetos: Radar O.S. e Controle de Leitos só entram com autorização */
/* ------------------------------------------------------------------ */
/** Projetos do portfólio, na ordem do trilho. `image`, `demoUrl` e `repoUrl` são opcionais. */
export const PROJECTS: Project[] = [
  {
    id: 'eficiclima',
    name: 'Eficiclima',
    category: 'Cliente · site institucional',
    summary:
      'Site de uma empresa de ar-condicionado em Curitiba: venda, locação, assinatura e manutenção, com guia de BTUs, dúvidas frequentes e orçamento direto pelo WhatsApp.',
    status: 'publicado',
    tech: ['Site responsivo', 'SEO local', 'Vercel'],
    image: '/projetos/eficiclima.webp',
    demoUrl: 'https://eficiclima.vercel.app/',
  },
]

/** Rótulos exibidos para cada status de projeto. */
export const PROJECT_STATUS_LABEL = {
  concluido: 'Concluído',
  publicado: 'Publicado',
  desenvolvimento: 'Em desenvolvimento',
  experimental: 'Experimental',
  conceito: 'Conceito',
} as const satisfies Record<ProjectStatus, string>

/* ------------------------------------------------------------------ */
/* Sobre                                                               */
/* ------------------------------------------------------------------ */
/** Seção Sobre. `accentLine` é o índice da linha do título em dourado. */
export const ABOUT = {
  label: 'Sobre a Yggdrasil',
  /** Título-manifesto, uma linha por item. */
  title: ['A árvore', 'que liga', 'mundos.'],
  accentLine: 2,
  paragraphs: [
    'Na mitologia nórdica, Yggdrasil é a árvore do mundo: suas raízes e seus galhos ligam os nove mundos. O estúdio nasceu dessa ideia. Conectar negócios que ainda não estão na internet ao mercado digital, com sites, aplicações, automações e inteligência artificial.',
    'À frente está Alexandre Lima, fundador e desenvolvedor. Antes do código, ele trabalhou com operações, administração, atendimento e vendas. Por isso cada projeto começa pela rotina real da empresa, e não pela tela bonita.',
  ],
  /** Trechos destacados nos parágrafos (sublinhado dourado desenhado na rolagem). */
  highlights: ['Yggdrasil é a árvore do mundo', 'nove mundos', 'Alexandre Lima', 'rotina real da empresa'],
  principle: 'Raiz firme, galhos que crescem: primeiro a solução que funciona, depois tudo o que ela pode virar.',
  signature: { name: 'Alexandre Lima', role: 'Fundador e desenvolvedor' },
  facts: [
    { tree: 'Raízes', glyph: 'roots', big: 'Curitiba', small: 'Sede no Paraná' },
    { tree: 'Tronco', glyph: 'trunk', big: 'Todo porte', small: 'Do pequeno ao grande negócio' },
    { tree: 'Galhos', glyph: 'branches', big: 'Brasil', small: 'Atendimento em todo o país' },
    { tree: 'Frutos', glyph: 'fruit', big: 'Web + IA', small: 'Sites, aplicações e automação' },
  ] satisfies Fact[],
  education: [
    { title: 'Análise e Desenvolvimento de Sistemas', place: 'Estácio' },
    { title: 'Desenvolvimento web', place: 'DevClub' },
    { title: 'Inteligência artificial e automação', place: 'Estudos complementares' },
  ],
}

/* ------------------------------------------------------------------ */
/* Habilidades: sem percentuais, só o estágio real de cada uma         */
/* ------------------------------------------------------------------ */
/** Rótulos dos estágios de habilidade (também formam a legenda dos anéis). */
export const SKILL_STATUS_LABEL = {
  pratico: 'Prático',
  desenvolvimento: 'Em desenvolvimento',
  aprendizado: 'Em aprendizado',
} as const satisfies Record<SkillStatus, string>

/** Grupos do Arsenal, na ordem 01, 02… (o grupo "Ferramentas" é acrescentado no fim, a partir de TOOLS). */
export const SKILL_GROUPS: SkillGroup[] = [
  {
    name: 'Base de desenvolvimento',
    description: 'Interfaces web responsivas e versionamento.',
    skills: [
      { name: 'HTML5', icon: TOOLS.html5.icon, status: 'pratico' },
      { name: 'CSS3', icon: TOOLS.css3.icon, status: 'pratico' },
      { name: 'JavaScript', icon: TOOLS.javascript.icon, status: 'pratico' },
      // React e Vue: estágio provisório, ajuste conforme a experiência real (pratico | desenvolvimento | aprendizado).
      { name: 'React', icon: TOOLS.react.icon, status: 'aprendizado' },
      { name: 'Vue', icon: TOOLS.vue.icon, status: 'aprendizado' },
      { name: 'Git', icon: TOOLS.git.icon, status: 'pratico' },
      { name: 'GitHub', icon: TOOLS.github.icon, status: 'pratico' },
      { name: 'Design responsivo', glyph: 'responsive', status: 'pratico' },
    ],
  },
  {
    name: 'Inteligência artificial',
    description: 'IA como ferramenta de produtividade, com validação técnica.',
    skills: [
      { name: 'IA generativa', glyph: 'sparkles', status: 'pratico' },
      { name: 'Engenharia de prompts', glyph: 'prompt', status: 'pratico' },
      { name: 'Desenvolvimento assistido por IA', glyph: 'assist', status: 'pratico' },
      { name: 'Agentes e integrações', glyph: 'agents', status: 'desenvolvimento' },
    ],
  },
  {
    name: 'Automação',
    description: 'Fluxos e integrações entre ferramentas.',
    skills: [
      { name: 'n8n', icon: TOOLS.n8n.icon, status: 'desenvolvimento' },
      { name: 'Integração entre ferramentas', glyph: 'link', status: 'desenvolvimento' },
      { name: 'APIs e automação de processos', glyph: 'api', status: 'desenvolvimento' },
    ],
  },
  {
    name: 'Desenvolvimento de jogos',
    description: 'Fundamentos de jogos 2D.',
    skills: [
      { name: 'Godot Engine', icon: TOOLS.godot.icon, status: 'desenvolvimento' },
      { name: 'GDScript', icon: TOOLS.godot.icon, status: 'aprendizado' },
      { name: 'Cenas, nós, personagens e colisões', glyph: 'scene', status: 'desenvolvimento' },
    ],
  },
]

/* ------------------------------------------------------------------ */
/* Processo (metodologia do documento mestre)                          */
/* ------------------------------------------------------------------ */
/**
 * Processo em 4 fases, nomeadas pelas partes da árvore (da raiz ao fruto).
 * `time` é o prazo típico de um site institucional (até 7 dias no total); projetos maiores são combinados no diagnóstico.
 */
export const PROCESS: Phase[] = [
  {
    tree: 'Raízes',
    title: 'Entender',
    text: 'Conversa sobre o negócio, o público e o problema a resolver.',
    you: 'Conta como a empresa funciona hoje',
    deliver: 'Diagnóstico e escopo do que será feito',
    time: '1 dia',
  },
  {
    tree: 'Tronco',
    title: 'Planejar',
    text: 'Estrutura, conteúdo e o caminho de cada visitante até o contato.',
    you: 'Aprova a estrutura e os textos',
    deliver: 'Mapa do site, protótipo e cronograma',
    time: '1 a 2 dias',
  },
  {
    tree: 'Galhos',
    title: 'Construir',
    text: 'Código organizado, testes no celular e no computador e SEO desde o início.',
    you: 'Acompanha as prévias e pede ajustes',
    deliver: 'Versão navegável a cada etapa',
    time: '2 a 3 dias',
  },
  {
    tree: 'Frutos',
    title: 'Entregar',
    text: 'Publicação, domínio, Google e documentação para o negócio seguir crescendo.',
    you: 'Valida a versão final',
    deliver: 'Site no ar, acessos e guia de uso',
    time: '1 dia',
  },
]

/** Perguntas frequentes: seção visível (FAQ) e dados estruturados FAQPage para o Google e as IAs. */
export const FAQ: FaqItem[] = [
  {
    q: 'O que a Yggdrasil faz?',
    a: 'Cria sites, aplicações web, automações e soluções com inteligência artificial para empresas que querem entrar ou crescer no mercado digital.',
  },
  {
    q: 'Vocês atendem fora de Curitiba?',
    a: 'Sim. A sede fica em Curitiba (PR), mas o atendimento é remoto e cobre todo o Brasil, por WhatsApp, e-mail e videochamada.',
  },
  {
    q: 'Minha empresa não tem nada na internet. Por onde começo?',
    a: 'Pela conversa de diagnóstico. Nela entendemos o negócio e definimos o primeiro passo certo: um site, uma página de vendas, um catálogo ou uma automação.',
  },
  {
    q: 'Atendem negócios pequenos e grandes?',
    a: 'Sim. O escopo se ajusta ao momento da empresa, do primeiro site de um negócio local a sistemas e automações para operações maiores.',
  },
  {
    q: 'O site vai aparecer no Google?',
    a: 'Os sites saem com SEO técnico desde o início: conteúdo legível pelos buscadores, dados estruturados, sitemap e carregamento rápido. A posição no Google também depende de conteúdo e tempo, e isso é explicado no planejamento.',
  },
  {
    q: 'Quanto custa e quanto tempo leva?',
    a: 'Um site institucional fica pronto em até 7 dias. O orçamento sai depois do diagnóstico, sem compromisso, e projetos maiores ganham cronograma próprio. Peça pelo WhatsApp ou pelo e-mail.',
  },
]

/**
 * Contatos. Campo vazio = canal oculto (ou marcador, com SHOW_PLACEHOLDERS).
 * WhatsApp com DDI, em qualquer formato: '+55 11 91234-5678'.
 */
export const CONTACT = {
  title: ['Vamos criar', 'algo único juntos.'],
  email: 'alexandrelimacost@gmail.com' as string,
  whatsapp: '+55 41 98491-2321' as string,
  /** Mensagem que já vem escrita quando a pessoa abre o WhatsApp pelo site. */
  whatsappMessage: 'Olá, Alexandre! Vim pelo site da Yggdrasil e quero conversar sobre um projeto.',
  /** Endereço exibido em duas linhas (rua e bairro / cidade). Vazio = oculto. */
  address: { street: 'Rua Fortaleza, 638 · Cajuru', city: 'Curitiba, PR' },
  /** Redes sociais; `icon` escolhe o desenho em SocialIcon. */
  socials: [
    { label: 'Instagram', handle: '@st.yggdrasil', icon: 'instagram', href: 'https://www.instagram.com/st.yggdrasil/' },
    { label: 'TikTok', handle: '@cod.pirata', icon: 'tiktok', href: 'https://www.tiktok.com/@cod.pirata' },
  ] as { label: string; handle: string; icon: 'instagram' | 'tiktok'; href: string }[],
}

/**
 * Link do WhatsApp (wa.me) com a mensagem pronta.
 * O número fica só com dígitos (formato exigido pelo wa.me, com DDI) e a mensagem vai codificada na URL.
 */
export function whatsappLink(message: string = CONTACT.whatsappMessage): string {
  return `https://wa.me/${CONTACT.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`
}
