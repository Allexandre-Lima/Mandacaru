/**
 * Rodapé: assinatura da marca, direitos e atalho de volta ao topo.
 * O ano é calculado na renderização, então não precisa de manutenção anual.
 * O link "#inicio" desliza pela rolagem suave quando ela está ativa (ver SmoothScroll).
 */
export function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="footer container">
      <img src="/marca/logo-horizontal.svg" alt="Mandacaru, estúdio de criação" width="2690" height="810" loading="lazy" />
      <span>© {year} Mandacaru Estúdio de Criação. Todos os direitos reservados.</span>
      <a href="#inicio">Voltar ao topo ↑</a>
    </footer>
  )
}
