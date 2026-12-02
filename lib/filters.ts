import { FEATURES } from "./features";
import type { DatePreset, ExploreFilters, ExploreView } from "./types";

export const DATE_PRESETS: DatePreset[] = [
  "hoje",
  "amanha",
  "fim-de-semana",
  "7-dias",
  "30-dias",
];

type RawParams = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) =>
  Array.isArray(v) ? v[0] : v;

export type ExploreState = ExploreFilters & {
  /** Legado: a alternância mapa/lista saiu (a lista é a Agenda, na página inicial). */
  view?: ExploreView;
  evento?: string;
  /** Cidade aberta no mapa real a partir da visão em pixel (não filtra a lista). */
  foco?: string;
};

/** Lê os filtros da query string, descartando valores inválidos. */
export function parseExploreParams(params: RawParams): ExploreState {
  const data = first(params.data);
  const view = first(params.view);
  const slug = (v: string | undefined) =>
    v && /^[a-z0-9-]{1,80}$/.test(v) ? v : undefined;
  return {
    data: DATE_PRESETS.includes(data as DatePreset)
      ? (data as DatePreset)
      : undefined,
    cidade: slug(first(params.cidade)),
    genero: FEATURES.GENRES ? slug(first(params.genero)) : undefined,
    view: view === "lista" ? "lista" : "mapa",
    evento: slug(first(params.evento)),
    foco: slug(first(params.foco)),
  };
}

/** Monta a URL com os filtros na query string, omitindo valores padrão. */
export function filtersHref(base: "/" | "/mapa", state: ExploreState): string {
  const q = new URLSearchParams();
  if (state.data) q.set("data", state.data);
  if (state.cidade) q.set("cidade", state.cidade);
  if (state.genero) q.set("genero", state.genero);
  if (state.evento) q.set("evento", state.evento);
  if (state.foco) q.set("foco", state.foco);
  const s = q.toString();
  return s ? `${base}?${s}` : base;
}

/** URL do mapa (/mapa). */
export const exploreHref = (state: ExploreState) => filtersHref("/mapa", state);

/** URL da Agenda (página inicial). */
export const agendaListHref = (state: ExploreState) => filtersHref("/", { ...state, evento: undefined, foco: undefined });

export function hasExploreFilters(state: ExploreState): boolean {
  return Boolean(state.data || state.cidade || state.genero);
}
