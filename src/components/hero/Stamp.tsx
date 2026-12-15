import { HERO } from '../../data/site'

/**
 * Carimbo circular do hero: texto em órbita (SVG textPath) e o cacto em xilogravura no centro.
 * Decorativo (aria-hidden): o mesmo texto já aparece no eyebrow do hero.
 */
export function Stamp() {
  // Repetido 2× para fechar a volta; textLength força o texto a ocupar exatamente o círculo
  const text = `${HERO.stampText.toUpperCase()} ✦ `.repeat(2)
  return (
    <div className="stamp" aria-hidden="true">
      <svg className="stamp__ring" viewBox="0 0 150 150">
        <defs>
          <path id="stamp-path" d="M75,75 m-58,0 a58,58 0 1,1 116,0 a58,58 0 1,1 -116,0" />
        </defs>
        <text className="stamp__text">
          <textPath href="#stamp-path" textLength="360" lengthAdjust="spacing">
            {text}
          </textPath>
        </text>
      </svg>
      <img className="stamp__art" src="/marca/cacto-arco.webp" alt="" width="480" height="611" />
    </div>
  )
}
