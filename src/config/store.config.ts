import heroImage from '@/assets/perfume-editorial.jpg';

export const storeConfig = {
  slug: 'maison-ambar',
  name: 'Maison Âmbar',
  niche: 'Perfumaria Selecionada',
  whatsapp: '5531997515006',
  whatsappDisplay: '(31) 99751-5006',
  instagramHandle: '@Perfumedoperfil',
  instagramUrl: 'https://www.instagram.com/perfumedoperfil/',
  physicalStore: {
    active: true,
    address: 'Rua Minas Gerais, 100, Cachoeira do Vale, Timóteo - MG',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Rua%20Minas%20Gerais%2C%20100%2C%20Cachoeira%20do%20Vale%2C%20Tim%C3%B3teo%20-%20MG',
  },
  theme: { primary: '#A67C37', background: '#FAF7F2', foreground: '#18181B', card: '#FFFFFF' },
  hero: {
    image: heroImage,
    badge: 'Perfumaria Selecionada',
    title: 'Sua assinatura olfativa em cada detalhe',
    subtitle: 'Fragrâncias que despertam memórias, revelam sua essência e tornam cada momento inesquecível. Descubra a sua.',
  },
  defaultAnnouncement: 'Fragrâncias 100% originais • Pronta entrega e envio para todo o Brasil',
  coupon: { code: 'PRIMEIRACOMPRA', percentage: 10 },
} as const;
