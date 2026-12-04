export type Offer = {
  id: string;
  type:
    | "desconto"
    | "lote_especial"
    | "codigo"
    | "tempo_limitado"
    | "cortesia"
    | "parceiro";
  label: string;
  price: number | null;
  valid_until: string;
  /** Link oficial da oferta; o clique passa por /r/[offerId]. */
  url?: string | null;
  is_demo: boolean;
};

export type OfficialLink = { label: string; url: string };

export type Organizer = { slug: string; name: string; links?: OfficialLink[] };

export type City = { slug: string; name: string; uf: string };
export type Genre = { slug: string; name: string };

export type DanceEvent = {
  id: string;
  slug: string;
  title: string;
  description: string;
  /** Descrição complementada por IA (material de divulgação insuficiente). */
  description_ai?: boolean;
  starts_at: string;
  ends_at: string;
  /**
   * Horário não divulgado: starts_at é 00:00 do primeiro dia e ends_at 23:59
   * do último (no fuso de São Paulo). Permite eventos de vários dias.
   */
  time_tbd?: boolean;
  /** Só o horário de início é conhecido; ends_at serve apenas para tirar o evento da agenda. */
  end_tbd?: boolean;
  /** Programação por dia, para eventos de vários dias (ex.: "Sexta: 22h às 4h."). */
  schedule_note?: string | null;
  /** Classificação etária, quando informada (ex.: 18). */
  min_age?: number | null;
  city: City;
  venue: {
    /** null quando o local ainda não foi divulgado. */
    name: string | null;
    address: string | null;
    lat: number;
    lng: number;
    /** "approximate" quando o ponto no mapa não corresponde ao endereço exato. */
    geo_precision?: "exact" | "approximate";
  };
  genres: Genre[];
  lineup: string[];
  /** Produtores/organizadores (cada um tem página em /organizador/[slug]). */
  organizers: Organizer[];
  is_free: boolean;
  /** 0 quando há opção de ingresso gratuito, mesmo que também haja pagos. */
  price_min: number | null;
  /** Condições de preço em uma frase (ex.: gratuito com entrada até 20h30). */
  price_note?: string | null;
  currency: "BRL";
  ticket_url: string | null;
  /** Plataforma de venda informada pela organização, quando não há link cadastrado. */
  ticket_platform?: string;
  image_url: string | null;
  /** "flyer" (padrão) ou "foto": sem flyer, foto do headliner ou do local em P&B claro. */
  image_kind?: "flyer" | "foto";
  /** Crédito da foto, quando a imagem não é o flyer oficial (ex.: "Divulgação / Cat Dealers"). */
  image_credit?: string | null;
  offers: Offer[];
  /** De onde a informação foi verificada. */
  source?: string;
  /** Destaque da página inicial, escolhido à mão: 1 (o grande) a 4 (ordem no topo). */
  featured?: number;
  /** Mini tag de destaque logo acima do título (ex.: "Headliner raro"). Uso raro; até 20 caracteres. */
  highlight?: string;
  /** Relevância editorial interna, 1 a 5 (nunca aparece no site). Sem nota, conta como 3. */
  stars?: number;
  status: "published" | "pending" | "cancelled";
  is_demo: boolean;
};

export type DatePreset =
  | "hoje"
  | "amanha"
  | "fim-de-semana"
  | "7-dias"
  | "30-dias";

export type ExploreView = "mapa" | "lista";

export type ExploreFilters = {
  data?: DatePreset;
  cidade?: string;
  genero?: string;
};

export type PriceFilter = "gratuito" | "pago";

/** Filtros completos da agenda (superconjunto dos do Explorar). */
export type EventFilters = ExploreFilters & {
  uf?: string;
  /** Busca por nome de artista no line-up. */
  artista?: string;
  /** Busca por venue, festival (título) ou organizador. */
  local?: string;
  preco?: PriceFilter;
  /** Apenas eventos com oferta ativa. */
  oferta?: boolean;
};
