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

export type City = { slug: string; name: string; uf: string };
export type Genre = { slug: string; name: string };

export type DanceEvent = {
  id: string;
  slug: string;
  title: string;
  description: string;
  starts_at: string;
  ends_at: string;
  city: City;
  venue: {
    name: string;
    address: string;
    lat: number;
    lng: number;
    /** "approximate" quando o ponto no mapa não corresponde ao endereço exato. */
    geo_precision?: "exact" | "approximate";
  };
  genres: Genre[];
  lineup: string[];
  organizer: { name: string; links?: OfficialLink[] };
  is_free: boolean;
  price_min: number | null;
  currency: "BRL";
  ticket_url: string | null;
  /** Plataforma de venda informada pela organização, quando não há link cadastrado. */
  ticket_platform?: string;
  image_url: string | null;
  offers: Offer[];
  /** De onde a informação foi verificada. */
  source?: string;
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
