# Yggdrasil — site oficial

Site one-page em português: React 18 + Vite + TypeScript, CSS por componente (Tailwind só na base) e GSAP.
Arquitetura, animações, SEO e assets estão no `README.md`. Leia antes de mudanças grandes.

## Comandos

```bash
npm run dev      # http://localhost:5173
npm run build    # tsc + build + SSR + pré-renderização (use para validar mudanças)
npm run preview  # serve dist/
npm run motion   # exporta o MP4 da marca (precisa de playwright chromium e ffmpeg)
```

## Regras

- Todo conteúdo fica em `src/data/site.ts` (SEO em `src/data/seo.ts`). Componentes só leem dali.
- Conteúdo: nenhuma competência sem evidência, sem percentuais, projetos operacionais só com autorização.
- GSAP sempre importado de `src/lib/gsap.ts`. Animações em `useGSAP` com `scope`; callbacks tardios com `contextSafe`.
- Respeitar `prefers-reduced-motion` (só opacidade muda).
- Paleta e tokens em `src/styles/base.css`. Não reativar `.container` do Tailwind.
- Cada arquivo abre com um comentário explicando o que faz; mantenha esse padrão.

## Documentos (artifacts)

- Plano de identidade, SEO e seções: https://claude.ai/artifact/WgLkp4eXL2UMvLNQNz3YrJ
- Prévia do site: https://claude.ai/artifact/EitjBXp95mk1LPVn3aXznM
