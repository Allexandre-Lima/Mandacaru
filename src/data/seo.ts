/**
 * Dados de SEO e GEO (busca no Google e em IAs como ChatGPT, Gemini e Perplexity).
 *
 * Tudo o que identifica a empresa para os buscadores fica aqui, num lugar só:
 * - `SITE`: endereço do site, título e descrição das buscas, imagem de compartilhamento.
 * - `BUSINESS`: nome, fundador, contato e endereço, usados no JSON-LD (dados estruturados).
 * - `jsonLd()`: monta os dados estruturados (schema.org) que vão no <head> do HTML.
 *
 * O script `scripts/prerender.mjs` lê este arquivo no build e escreve o <head>,
 * o robots.txt, o sitemap.xml e o llms.txt.
 *
 * Mantenha nome, endereço e telefone IGUAIS aos do Perfil da Empresa no Google e do Instagram:
 * a consistência desses três dados é um dos sinais mais fortes para a busca.
 */
import { CONTACT } from './site'

/**
 * Endereço público do site, sem barra no final. Vem do build (ver vite.config.ts):
 * na Vercel é preenchido sozinho; com domínio próprio, defina SITE_URL nas variáveis de ambiente.
 */
export const SITE_URL: string = import.meta.env.VITE_SITE_URL

export const SITE = {
  url: SITE_URL,
  name: 'Mandacaru Estúdio de Criação',
  /** Até ~60 caracteres: aparece como título azul no Google. */
  title: 'Mandacaru · Estúdio de criação: marca, sites e IA',
  /** Até ~155 caracteres: o resumo cinza embaixo do título no Google. */
  description:
    'Estúdio de criação de Curitiba: identidade visual, motion, sites, aplicações e automações com IA para marcas de todo o Brasil, do pequeno ao grande negócio.',
  /** Imagem de 1200×630 usada no WhatsApp, Instagram, LinkedIn e afins. */
  ogImage: '/og/mandacaru-og.jpg',
  locale: 'pt_BR',
  themeColor: '#171513',
} as const

export const BUSINESS = {
  name: 'Mandacaru Estúdio de Criação',
  alternateName: 'Mandacaru',
  slogan: 'Design que floresce onde ninguém espera.',
  founder: { name: 'Alexandre Lima', jobTitle: 'Fundador e diretor criativo' },
  email: CONTACT.email,
  /** Formato internacional E.164, exigido pelo schema.org. */
  telephone: '+5541984912321',
  address: {
    streetAddress: 'Rua Fortaleza, 638',
    neighborhood: 'Cajuru',
    city: 'Curitiba',
    region: 'PR',
    postalCode: '',
    country: 'BR',
  },
  /** Onde atende: o país inteiro (a cidade é a sede, não o limite). */
  areaServed: 'Brasil',
  sameAs: CONTACT.socials.map((s) => s.href),
  services: [
    'Identidade visual',
    'Motion design',
    'Criação de sites profissionais',
    'Aplicações web sob medida',
    'Automação de processos com n8n',
    'Soluções com inteligência artificial',
    'Jogos 2D e experiências interativas',
    'Design e materiais digitais',
  ],
} as const

/** Monta o JSON-LD (schema.org) da página: empresa, fundador e site, ligados por @id. */
export function jsonLd() {
  const orgId = `${SITE_URL}/#organizacao`
  const personId = `${SITE_URL}/#fundador`
  const a = BUSINESS.address

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ProfessionalService',
        '@id': orgId,
        name: BUSINESS.name,
        alternateName: BUSINESS.alternateName,
        slogan: BUSINESS.slogan,
        description: SITE.description,
        url: SITE_URL,
        logo: `${SITE_URL}/marca/monograma.png`,
        image: `${SITE_URL}${SITE.ogImage}`,
        email: BUSINESS.email,
        telephone: BUSINESS.telephone,
        address: {
          '@type': 'PostalAddress',
          streetAddress: `${a.streetAddress} - ${a.neighborhood}`,
          addressLocality: a.city,
          addressRegion: a.region,
          ...(a.postalCode ? { postalCode: a.postalCode } : {}),
          addressCountry: a.country,
        },
        areaServed: { '@type': 'Country', name: BUSINESS.areaServed },
        founder: { '@id': personId },
        sameAs: BUSINESS.sameAs,
        knowsAbout: BUSINESS.services,
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: 'Serviços',
          itemListElement: BUSINESS.services.map((name) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name } })),
        },
      },
      {
        '@type': 'Person',
        '@id': personId,
        name: BUSINESS.founder.name,
        jobTitle: BUSINESS.founder.jobTitle,
        worksFor: { '@id': orgId },
        sameAs: BUSINESS.sameAs,
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#site`,
        url: SITE_URL,
        name: SITE.name,
        inLanguage: 'pt-BR',
        publisher: { '@id': orgId },
      },
    ],
  }
}
