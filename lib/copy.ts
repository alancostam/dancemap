/** Textos da interface pública, em PT-BR. */
export const copy = {
  brand: {
    name: "DanceMap",
    tagline: "Música eletrônica no Brasil, no mapa.",
    description:
      "Descubra festas, clubes e festivais de música eletrônica pelo Brasil: mapa, agenda e ingressos pelos canais oficiais.",
  },
  nav: {
    explore: "Explorar",
  },
  explore: {
    title: "Explorar",
    heading: "O que toca por aí",
    loading: "Carregando eventos…",
    results: (n: number) =>
      n === 0 ? "Nenhum evento" : n === 1 ? "1 evento" : `${n} eventos`,
    empty: "Nenhum evento encontrado com esses filtros.",
    emptyHint: "Tente outra data, cidade ou gênero.",
    clearFilters: "Limpar filtros",
    showOnMap: "Ver no mapa",
  },
  view: {
    label: "Modo de visualização",
    map: "Mapa",
    list: "Lista",
  },
  filters: {
    label: "Filtros",
    date: "Data",
    city: "Cidade",
    genre: "Gênero",
    anyDate: "Qualquer data",
    anyCity: "Todas as cidades",
    anyGenre: "Todos os gêneros",
    presets: {
      hoje: "Hoje",
      amanha: "Amanhã",
      "fim-de-semana": "Este fim de semana",
      "7-dias": "Próximos 7 dias",
      "30-dias": "Próximos 30 dias",
    },
  },
  event: {
    lineup: "Line-up",
    venue: "Local",
    organizer: "Organização",
    offer: "Oferta",
    offerUntil: "válida até",
    close: "Fechar",
    noTickets:
      "Evento fictício: não há venda de ingressos nem link oficial.",
    ticketPlatform: (p: string) => `Ingressos à venda via ${p}.`,
    approximateLocation: "Posição no mapa aproximada; confira o endereço.",
    source: "Fonte",
    back: "Explorar",
    open: "Ver evento",
    about: "Sobre",
    location: "Local",
    tickets: "Ingressos",
    buy: "Comprar no site oficial",
    buyOffer: "Usar oferta no site oficial",
    share: "Compartilhar no WhatsApp",
    openInMap: "Ver no mapa do DanceMap",
    officialLinks: "Redes oficiais",
    related: "Próximos eventos relacionados",
    ended: "Evento encerrado",
    happeningNow: "Acontecendo agora",
    notFound: "Evento não encontrado.",
  },
  price: {
    free: "Gratuito",
    from: "a partir de",
    unknown: "Preço não informado",
  },
  demo: {
    badge: "Demonstração",
    footer:
      "Os eventos exibidos são fictícios, criados para demonstração. Datas, preços, ofertas e disponibilidade não são informações verificadas.",
  },
  notFound: {
    title: "Página não encontrada",
    text: "O endereço pode ter mudado ou o evento não está mais publicado.",
    back: "Voltar para Explorar",
  },
  map: {
    label: "Mapa de eventos",
    unavailable: "Não foi possível carregar o mapa.",
  },
} as const;
