import { useEffect, useState } from 'react'

/**
 * Descobre qual seção está no centro da tela, para destacar o link correspondente na navbar.
 *
 * Usa IntersectionObserver com uma "faixa" estreita no meio da viewport (rootMargin -45% / -50%):
 * a seção que cruza essa faixa é a ativa. Não faz cálculo a cada rolagem, então não pesa.
 * Funciona igual com a rolagem suave, porque o observer mede a posição visual dos elementos.
 *
 * @param ids Ids das seções, na ordem da página. Passe uma referência estável (constante de módulo).
 * @returns O id da seção ativa; começa pela primeira.
 */
export function useActiveSection(ids: readonly string[]): string {
  const [active, setActive] = useState(ids[0])

  useEffect(() => {
    const sections = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => el !== null)
    if (!sections.length) return

    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && setActive(entry.target.id)),
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 },
    )
    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [ids])

  return active
}
