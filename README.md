# Mandacaru — estúdio de criação (site oficial)

Site de página única (one-page) do estúdio, em português.
React 18 + Vite + TypeScript, CSS próprio por componente (Tailwind só para a base) e **GSAP** para movimento e rolagem.

## Como rodar

```bash
npm install      # instala as dependências
npm run dev      # servidor de desenvolvimento em http://localhost:5173
npm run build    # checa os tipos, gera dist/ e pré-renderiza o HTML com o SEO (ver abaixo)
npm run preview  # serve a pasta dist/ para conferir o build
```

Requer Node 18 ou mais novo.

## Onde mudar o conteúdo

Tudo fica em **`src/data/site.ts`** (fonte: Documento Mestre). Os componentes só leem dali.

| O que | Constante |
| --- | --- |
| Menu e botão da navbar | `NAV_ITEMS`, `NAV_CTA` |
| Abertura | `HERO` |
| Faixa de frentes ("Forja") | `PILLARS`, `TICKER` |
| Projetos | `PROJECTS` (imagem, demo e repositório são opcionais) |
| Serviços | `SERVICES` (as cenas animadas ficam em `components/services/ServiceScene.tsx`) |
| Sobre, destaques do texto, fatos e formação | `ABOUT` |
| Habilidades | `SKILL_GROUPS` (estágio, sem percentuais) e `TOOLS` / `TOOL_ORDER` |
| Processo | `PROCESS` (4 fases: Raízes, Tronco, Galhos, Frutos) |
| Dúvidas frequentes | `FAQ` (também vira FAQPage no Google) |
| Contato | `CONTACT` (inclui a mensagem pronta do WhatsApp e as redes) |

Regras de conteúdo: nenhuma competência sem evidência, sem percentuais, projetos operacionais só com autorização.

Ícones: caminho do Devicon (`devicon: 'html5/html5-original'`) ou arquivo local (`src: '/icons/claude.svg'`). Se não houver ou não carregar, aparece um ícone funcional (`glyph`) e, por último, um monograma.

## Estrutura

```
src/
├─ main.tsx                 entrada: monta o App e os estilos globais
├─ App.tsx                  ordem das seções; navbar fora da rolagem suave
├─ lib/gsap.ts              ponto único do GSAP: plugins registrados e media queries (MEDIA)
├─ data/
│  ├─ site.ts               todo o conteúdo
│  └─ types.ts              tipos do conteúdo
├─ hooks/
│  ├─ useMediaQuery.ts      acompanha uma media query
│  ├─ useReducedMotion.ts   "reduzir movimento" do sistema
│  ├─ useActiveSection.ts   seção visível (destaque da navbar)
│  ├─ useLantern.ts         luz do retrato do hero (GSAP quickTo)
│  ├─ useMagnetic.ts        efeito ímã do botão (GSAP quickTo)
│  └─ useLitProximity.ts    lanterna que acende os ícones do Arsenal
├─ components/
│  ├─ layout/               Navbar, Footer, SmoothScroll (ScrollSmoother)
│  ├─ hero/                 Hero (linha do tempo GSAP) e Stamp (carimbo)
│  ├─ sections/             StatsBand, Projects, Services, About (+ AboutFacts), Skills, Process,
│  │                        BrandVideo (vídeo de apresentação), Faq, Contact
│  ├─ services/             ServiceScene: as 5 cenas animadas dos serviços
│  └─ ui/                   Reveal, ScrambleText, ToolIcon, SkillGlyph, Icons, glow
└─ styles/base.css          tokens da marca, reset e utilitários
```

Cada arquivo abre com um comentário explicando o que faz e as decisões não óbvias; funções e props exportadas têm JSDoc.

## Movimento e rolagem (GSAP)

GSAP 3 e todos os plugins são gratuitos, inclusive para uso comercial. Tudo é importado de `src/lib/gsap.ts`.

- **Rolagem suave** (`components/layout/SmoothScroll.tsx`): GSAP ScrollSmoother no site inteiro, só com mouse/trackpad. No toque a rolagem fica nativa, que é a mais fluida no celular. Links de âncora deslizam até a seção, descontando a navbar. `data-speed` / `data-lag` em qualquer elemento criam profundidade.
- **Abertura do hero** (`Hero.tsx`): uma linha do tempo só (bloco, selo decodificado com ScrambleText, título letra a letra com SplitText, retrato, luz, texto e botão), parallax leve com o mouse e carimbo girando.
- **Serviços** (`Services.tsx`): travessia com ScrollTrigger. A seção fica fixa e a rolagem vertical empurra o trilho; cada painel encaixa ao parar (snap), o conteúdo entra em camadas (`containerAnimation`), o número grande corre em parallax e o trilho inclina levemente com a velocidade. Abaixo de 901px ou com movimento reduzido vira um trilho nativo com snap. Com movimento reduzido, o botão "Ver com animação" liga a travessia e as cenas só nesta seção.
- **Cenas dos serviços** (`services/ServiceScene.tsx`): cada serviço tem uma pequena tela em traço dourado (site, editor, fluxo de automação, jogo, prancheta). Ela se monta ao entrar na tela (DrawSVG) e depois segue viva num ciclo sutil (MotionPath, cursor, personagem); pausa fora da tela (IntersectionObserver).
- **Sobre** (`About.tsx` e `AboutFacts.tsx`): título letra a letra por máscara (SplitText), retrato abrindo como cortina, linha de "seiva" que cresce com a rolagem, parágrafos linha a linha com sublinhado dourado nos trechos-chave, princípio que acende palavra por palavra e nome decodificado. A faixa de fatos mostra as quatro partes da árvore e acende com a seiva.
- **Processo** (`Process.tsx`): rota dourada da raiz ao fruto, com `scrub`; cada fase acende quando a rota chega nela.
- **Vídeo de apresentação** (`BrandVideo.tsx`): toca mudo quando entra na tela (ver abaixo).
- **Projetos** (`Projects.tsx`): trilho nativo com snap, arrastar com o mouse, setas, contador e progresso.
- **Habilidades** (`Skills.tsx`): ícones em silhueta que a lanterna do cursor acende; legendas "decodificadas".
- **Entradas ao rolar**: componente `Reveal` (IntersectionObserver + CSS), leve e sem GSAP.

Boas práticas seguidas:

- Animações nascem em `useGSAP` com `scope`, então são limpas sozinhas ao desmontar.
- Callbacks criados depois (eventos) usam `contextSafe`.
- `gsap.quickTo` para tudo que segue o cursor (um tween reaproveitado, sem criar objetos por evento).
- `gsap.matchMedia` separa desktop, toque e movimento reduzido.
- Diretrizes de Emil Kowalski: cada animação tem um papel (principal, apoio, decoração), curvas próprias, nada nasce de `scale(0)`, e com movimento reduzido só a opacidade muda.

## Vídeo de apresentação

A seção "O estúdio em 30 segundos" (`BrandVideo.tsx`) mostra `public/video/apresentacao-mandacaru.mp4` (30 s, 1920×1080, H.264, sem áudio), com a capa `public/video/apresentacao-capa.webp`.

- O arquivo só baixa quando a pessoa chega perto da seção (`preload="none"`).
- Toca mudo e em loop enquanto ao menos metade do vídeo está na tela; pausa ao sair.
- Com movimento reduzido nada toca sozinho; os controles nativos ficam disponíveis.
- Para trocar o vídeo, substitua o MP4 (H.264 para tocar em todos os navegadores) e a capa.

## Responsividade

| Largura | O que muda |
| --- | --- |
| ≤ 1000px | Sobre e Contato em uma coluna |
| ≤ 900px | Navbar vira menu; hero empilhado; Serviços vira trilho nativo |
| ≤ 800px | Forja em 2 colunas; grupos do Arsenal empilhados |
| ≤ 560px | Arsenal em grade regular de 3 colunas |
| ≤ 520px | Processo vira linha do tempo vertical |

Conferido em 375, 390, 768, 820, 1024 e 1440px: sem rolagem lateral, texto mínimo de 11px e alvos de toque de 44px.

Observação: o utilitário `.container` do Tailwind está desligado em `tailwind.config.js` (`corePlugins.container: false`), porque colidia com a classe `.container` do site e causava rolagem lateral.

## SEO e GEO (Google e IAs)

- **HTML pré-renderizado:** `npm run build` gera o site, depois um bundle de servidor (`src/entry-server.tsx`) e roda `scripts/prerender.mjs`, que grava o conteúdo pronto dentro do `index.html`. Google e robôs de IA leem tudo sem executar JavaScript; no navegador o React só "hidrata" esse HTML.
- **Dados em um lugar:** `src/data/seo.ts` (título, descrição, empresa, fundador, endereço, serviços). O script escreve no `<head>` o canônico, Open Graph/Twitter e o JSON-LD (ProfessionalService, Person, WebSite e FAQPage), e gera `robots.txt`, `sitemap.xml` e `llms.txt`.
- **Endereço do site:** na Vercel é preenchido sozinho (`VERCEL_PROJECT_PRODUCTION_URL`). Com domínio próprio, crie a variável de ambiente `SITE_URL` (ex.: `https://mandacaru.com.br`) na Vercel e faça um novo deploy.
- **Imagem de compartilhamento:** `public/og/mandacaru-og.jpg` (1200×630, o cartão final do vídeo).
- Mantenha nome, endereço e telefone iguais no site, no Perfil da Empresa no Google e nas redes.

## Acessibilidade

- Link "Pular para o conteúdo", foco visível, navbar com `aria-current` na seção ativa.
- Menu mobile com `aria-expanded` / `aria-controls`, fecha com Escape.
- Ícones decorativos com `aria-hidden`; estágios das habilidades lidos por texto oculto (`.sr-only`).
- `prefers-reduced-motion`: sem deslocamentos, sem rolagem suave, lanterna parada no rosto.

## Identidade (Mandacaru)

A mesma do vídeo de apresentação. Posicionamento: "Design que floresce onde ninguém espera." Manifesto: "O mandacaru floresce onde quase nada cresce. Raiz funda. Guarda o que importa. Atravessa a seca de pé."

- **Paleta:** preto `#171513`, papel `#E9DDC5`, terracota `#C66A43`, ouro `#C9A45B`, cinza `#B9AD97`. Tokens em `src/styles/base.css` (`--preto`, `--papel`, `--terra`, `--ouro`, `--cinza`; `--terra-ink` é a terracota escura para texto sobre o papel). Os nomes antigos (`--navy`, `--tq`, `--vi`, `--cy`, `--ivory`…) apontam para esses tokens.
- **Tipografia:** Barlow Condensed nos títulos, Barlow no texto e Crimson Text itálico na palavra de destaque (classe `.accent`, helper `withAccent` em `components/ui/Accent.tsx`).
- **Grafismo:** hachura diagonal (`--hatch`, `--hatch-light`) e o símbolo oficial (cacto em xilogravura).

## Assets (`public/`)

- `marca/logo-horizontal.svg` (navbar e rodapé), `marca/logo-vertical-claro.svg` (contato) e `marca/simbolo-claro.svg` (carimbo do hero): identidade oficial, vetorizada a partir dos PNGs aprovados.
- `favicon.png`, `marca/apple-touch-icon.png`, `marca/simbolo.png` (JSON-LD) e `og/mandacaru-og.jpg`: gerados da mesma identidade; ficam em bitmap porque iOS, buscadores e redes sociais não aceitam SVG bem.
- `projetos/*.webp`: capturas dos sites publicados.
- `icons/*.svg`: logotipos das ferramentas (Simple Icons CC0; ChatGPT via Font Awesome CC BY 4.0). Licenças em `icons/LICENCAS.md`. O Google Flow usa um ícone de vídeo (não há logotipo no Devicon).
- `hero/retrato.webp`: retrato do fundador (recorte).

## Desempenho (Lighthouse, build de produção)

| | Desempenho | Acessibilidade | Boas práticas | SEO |
| --- | --- | --- | --- | --- |
| Computador | 93 | 96 | 100 | 100 |
| Celular (simulado, 4G lento) | 74 | 96 | 100 | 100 |

- Fontes do Google carregam sem bloquear a primeira pintura; imagens com largura e altura; símbolo e logo em WebP.
- O que ainda pesa no celular é o tempo de execução do JavaScript (React + GSAP com plugins). Próximo passo, se necessário: carregar sob demanda as seções mais abaixo.

## Pendências conhecidas

- Comprar o domínio e definir `SITE_URL` na Vercel.
- Criar o Perfil da Empresa no Google com os mesmos dados do site.
- React e Vue como "Em aprendizado" (provisório): ajuste o `status` em `SKILL_GROUPS`.
