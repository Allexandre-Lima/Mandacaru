import { useEffect, useRef } from 'react'
import { CONTACT } from '../../data/site'
import { MEDIA } from '../../lib/gsap'
import { withAccent } from '../ui/Accent'
import { Reveal } from '../ui/Reveal'

/** Vídeo de apresentação da marca (30 s, 1920×1080, H.264 sem áudio). */
const VIDEO = { src: '/video/apresentacao-mandacaru.mp4', poster: '/video/apresentacao-capa.webp', width: 1920, height: 1080 }

/**
 * Vídeo de apresentação do Mandacaru: Alexandre apresenta o estúdio em 30 segundos.
 *
 * - O vídeo não tem trilha, então toca mudo sozinho quando ao menos metade dele está na tela
 *   e pausa ao sair (IntersectionObserver), sem gastar bateria fora da vista.
 * - `preload="none"` com capa: os 2,5 MB só baixam quando a pessoa chega perto da seção.
 * - Com movimento reduzido nada toca sozinho; os controles nativos ficam disponíveis.
 */
export function BrandVideo() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const instagram = CONTACT.socials.find((s) => s.icon === 'instagram')

  useEffect(() => {
    const video = videoRef.current
    if (!video || !window.matchMedia(MEDIA.motion).matches) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => undefined)
        else video.pause()
      },
      { threshold: 0.5 },
    )
    io.observe(video)
    return () => io.disconnect()
  }, [])

  return (
    <section id="filme" className="section container bv" aria-labelledby="filme-titulo">
      <div className="section__head bv__head">
        <h2 id="filme-titulo" className="display section__title">
          O estúdio em {withAccent('30 segundos', '30 segundos')}
        </h2>
        <p className="bv__lead">Alexandre Lima, fundador e diretor criativo, apresenta o Mandacaru.</p>
      </div>

      <Reveal className="bv__frame">
        <video
          ref={videoRef}
          className="bv__video"
          src={VIDEO.src}
          poster={VIDEO.poster}
          width={VIDEO.width}
          height={VIDEO.height}
          muted
          loop
          playsInline
          controls
          preload="none"
          aria-label="Vídeo de apresentação do Mandacaru, estúdio de criação"
        />
      </Reveal>

      {instagram && (
        <p className="bv__foot">
          Mais bastidores no Instagram e no TikTok:{' '}
          <a href={instagram.href} target="_blank" rel="noopener noreferrer">
            {instagram.handle}
          </a>
        </p>
      )}
    </section>
  )
}
