# Mandacaru — site oficial (estúdio de criação)

Site one-page em português: React 18 + Vite + TypeScript, CSS por componente (Tailwind só na base) e GSAP.
Arquitetura, animações, SEO e assets estão no `README.md`. Leia antes de mudanças grandes.

## Comandos

```bash
npm run dev      # http://localhost:5173
npm run build    # tsc + build + SSR + pré-renderização (use para validar mudanças)
npm run preview  # serve dist/
```

## Regras

- Todo conteúdo fica em `src/data/site.ts` (SEO em `src/data/seo.ts`). Componentes só leem dali.
- Conteúdo: nenhuma competência sem evidência, sem percentuais, projetos operacionais só com autorização.
- GSAP sempre importado de `src/lib/gsap.ts`. Animações em `useGSAP` com `scope`; callbacks tardios com `contextSafe`.
- Animações sempre ativas, mesmo com `prefers-reduced-motion` (decisão do estúdio). A regra fica em `MEDIA`, em `src/lib/gsap.ts`.
- Paleta e tokens em `src/styles/base.css`. Não reativar `.container` do Tailwind.
- Cada arquivo abre com um comentário explicando o que faz; mantenha esse padrão.

## Publicação

- Produção: https://mandacaru-estudio.vercel.app (projeto `mandacaru-estudio` na Vercel; o endereço antigo yggdrasil-site-five.vercel.app redireciona para ele, via `vercel.json`).
- Repositório: https://github.com/Allexandre-Lima/Mandacaru (push na `main` publica).
- `SITE_URL` na Vercel (produção) fixa o endereço canônico do SEO.

## Documentos (artifacts)

- Plano de identidade, SEO e seções: https://claude.ai/artifact/WgLkp4eXL2UMvLNQNz3YrJ
- Prévia do site: https://claude.ai/artifact/EitjBXp95mk1LPVn3aXznM
