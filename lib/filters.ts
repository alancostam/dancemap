import type {
  DatePreset,
  EventFilters,
  ExploreFilters,
  ExploreView,
} from "./types";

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
  view: ExploreView;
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
    genero: slug(first(params.genero)),
    view: view === "lista" ? "lista" : "mapa",
    evento: slug(first(params.evento)),
    foco: slug(first(params.foco)),
  };
}

/** Monta a URL de Explorar a partir do estado, omitindo valores padrão. */
export function exploreHref(state: ExploreState): string {
  const q = new URLSearchParams();
  if (state.data) q.set("data", state.data);
  if (state.cidade) q.set("cidade", state.cidade);
  if (state.genero) q.set("genero", state.genero);
  if (state.view === "lista") q.set("view", "lista");
  if (state.evento) q.set("evento", state.evento);
  if (state.foco) q.set("foco", state.foco);
  const s = q.toString();
  return s ? `/?${s}` : "/";
}

export type AgendaState = EventFilters;

const text = (v: string | undefined) => {
  const t = v?.trim().slice(0, 60);
  return t ? t : undefined;
};

/** Lê os filtros da agenda da query string. */
export function parseAgendaParams(params: RawParams): AgendaState {
  const base = parseExploreParams(params);
  const uf = first(params.uf)?.toUpperCase();
  const preco = first(params.preco);
  return {
    data: base.data,
    cidade: base.cidade,
    genero: base.genero,
    uf: uf && /^[A-Z]{2}$/.test(uf) ? uf : undefined,
    artista: text(first(params.artista)),
    local: text(first(params.local)),
    preco: preco === "gratuito" || preco === "pago" ? preco : undefined,
    oferta: first(params.oferta) === "1" || undefined,
  };
}

export function agendaHref(state: AgendaState): string {
  const q = new URLSearchParams();
  if (state.data) q.set("data", state.data);
  if (state.cidade) q.set("cidade", state.cidade);
  if (state.uf) q.set("uf", state.uf);
  if (state.genero) q.set("genero", state.genero);
  if (state.artista) q.set("artista", state.artista);
  if (state.local) q.set("local", state.local);
  if (state.preco) q.set("preco", state.preco);
  if (state.oferta) q.set("oferta", "1");
  const s = q.toString();
  return s ? `/agenda?${s}` : "/agenda";
}

export function hasAgendaFilters(state: AgendaState): boolean {
  return Object.values(state).some(Boolean);
}
