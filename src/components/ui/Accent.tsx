import type { ReactNode } from 'react'

/**
 * Destaca uma palavra dentro de um texto com a serifa itálica da marca (classe `.accent`),
 * como "floresce" no vídeo de apresentação do Mandacaru.
 * Sem `word`, ou se a palavra não estiver no texto, devolve o texto como veio.
 */
export function withAccent(text: string, word?: string): ReactNode {
  const i = word ? text.indexOf(word) : -1
  if (!word || i < 0) return text
  return (
    <>
      {text.slice(0, i)}
      <em className="accent">{word}</em>
      {text.slice(i + word.length)}
    </>
  )
}
