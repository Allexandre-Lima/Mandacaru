/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#171719',
        marfim: '#F2F0EA',
        ouro: '#C9A45B',
        grafite: '#303033',
      },
      fontFamily: {
        mono: ["'JetBrains Mono'", 'ui-monospace', 'monospace'],
        display: ["'Inter'", 'system-ui', 'sans-serif'],
      },
    },
  },
  // O site usa a classe .container própria (base.css). O utilitário homônimo do Tailwind
  // fixaria width: 100% e max-width por breakpoint, causando rolagem lateral e layout preso à esquerda.
  corePlugins: { container: false },
  plugins: [],
}
