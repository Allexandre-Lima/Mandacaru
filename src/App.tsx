/**
 * Estrutura da página única (one-page) do Yggdrasil.
 *
 * Ordem das camadas:
 * 1. Link "Pular para o conteúdo" e Navbar: ficam FORA do SmoothScroll porque são fixos na tela.
 *    O ScrollSmoother move o conteúdo com transform, e um elemento fixo dentro dele rolaria junto.
 * 2. SmoothScroll: envolve o <main> e o rodapé, que são o conteúdo rolável.
 *
 * A ordem das seções aqui é a ordem da página; os ids de cada uma (usados pela navbar e pelas
 * âncoras) estão nos próprios componentes e em NAV_ITEMS (src/data/site.ts).
 */
import { Hero } from './components/hero/Hero'
import { Footer } from './components/layout/Footer'
import { Navbar } from './components/layout/Navbar'
import { SmoothScroll } from './components/layout/SmoothScroll'
import { About } from './components/sections/About'
import { BrandMotion } from './components/sections/BrandMotion'
import { Contact } from './components/sections/Contact'
import { Faq } from './components/sections/Faq'
import { Process } from './components/sections/Process'
import { Projects } from './components/sections/Projects'
import { Services } from './components/sections/Services'
import { Skills } from './components/sections/Skills'
import { StatsBand } from './components/sections/StatsBand'
import './components/sections/sections.css'

export default function App() {
  return (
    <>
      <a href="#conteudo" className="skip">
        Pular para o conteúdo
      </a>
      <Navbar />
      <SmoothScroll>
        <main id="conteudo">
          <Hero />
          <StatsBand />
          <Projects />
          <Services />
          <About />
          <Skills />
          <Process />
          <BrandMotion />
          <Faq />
          <Contact />
        </main>
        <Footer />
      </SmoothScroll>
    </>
  )
}
