import { CONTACT, SHOW_PLACEHOLDERS, whatsappLink } from '../../data/site'
import { withAccent } from '../ui/Accent'
import { ArrowUpRight } from '../ui/Icons'
import { Reveal } from '../ui/Reveal'
import { SocialIcon } from '../ui/SocialIcon'

/** Atributos de link externo: nova aba, sem repassar a página de origem (segurança e privacidade). */
const external = { target: '_blank', rel: 'noopener noreferrer' } as const

/**
 * Contato: chamada final, logotipo e canais.
 *
 * - O cartão terracota "Bora tirar sua marca do papel?" inteiro é um link para o WhatsApp,
 *   com a mensagem pronta de CONTACT.whatsappMessage (área de clique grande, ótima no celular).
 * - Canais e redes com ícone + texto: o texto continua legível e clicável para quem não reconhece o ícone.
 * - Cada canal só aparece se estiver preenchido em CONTACT (src/data/site.ts); com
 *   `SHOW_PLACEHOLDERS = true`, o que faltar aparece como marcador "[ … ]".
 */
export function Contact() {
  const whatsapp = CONTACT.whatsapp ? whatsappLink() : undefined
  const missing = (label: string) => (SHOW_PLACEHOLDERS ? <li className="is-missing">[ {label} ]</li> : null)

  return (
    <section id="contato" className="contact" aria-labelledby="contato-titulo">
      <div className="contact__inner container">
        <Reveal>
          {whatsapp ? (
            <a href={whatsapp} {...external} className="contact__cta" aria-label={`${CONTACT.title.join(' ')} Conversar no WhatsApp`}>
              <h2 id="contato-titulo" className="display">
                {CONTACT.title[0]}
                <br />
                {withAccent(CONTACT.title[1], CONTACT.accent)}
              </h2>
              <span className="contact__go" aria-hidden="true">
                <ArrowUpRight />
              </span>
            </a>
          ) : (
            <div className="contact__cta">
              <h2 id="contato-titulo" className="display">
                {CONTACT.title[0]}
                <br />
                {withAccent(CONTACT.title[1], CONTACT.accent)}
              </h2>
            </div>
          )}
        </Reveal>

        <Reveal delay={0.1} className="contact__logo">
          <img className="contact__art" src="/marca/cacto-arco.webp" alt="" width="480" height="611" loading="lazy" />
          <p className="contact__word">
            Mandacaru
            <span>
              estúdio de <em className="accent">criação</em>
            </span>
          </p>
        </Reveal>

        <Reveal delay={0.2} className="contact__info">
          <h3>Contato</h3>
          <ul>
            {whatsapp ? (
              <li>
                <a href={whatsapp} {...external} className="contact__link">
                  <SocialIcon name="whatsapp" />
                  <span>{CONTACT.whatsapp}</span>
                </a>
              </li>
            ) : (
              missing('WhatsApp')
            )}
            {CONTACT.email ? (
              <li>
                <a href={`mailto:${CONTACT.email}`} className="contact__link">
                  <SocialIcon name="email" />
                  <span>{CONTACT.email}</span>
                </a>
              </li>
            ) : (
              missing('e-mail')
            )}
            {CONTACT.address.street ? (
              <li>
                <address className="contact__link contact__address">
                  <SocialIcon name="location" />
                  <span>
                    {CONTACT.address.street}
                    <br />
                    {CONTACT.address.city}
                  </span>
                </address>
              </li>
            ) : (
              missing('endereço')
            )}
          </ul>

          <h3>Redes</h3>
          <ul className="contact__socials">
            {CONTACT.socials.length
              ? CONTACT.socials.map((s) => (
                  <li key={s.label}>
                    <a href={s.href} {...external} className="contact__link" aria-label={`Mandacaru no ${s.label}`}>
                      <SocialIcon name={s.icon} />
                      <span>{s.handle}</span>
                    </a>
                  </li>
                ))
              : missing('Instagram · TikTok')}
          </ul>
        </Reveal>
      </div>
    </section>
  )
}
