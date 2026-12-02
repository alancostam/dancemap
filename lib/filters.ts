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
  view: ExploreView;
  evento?: string;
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
  const s = q.toString();
  return s ? `/?${s}` : "/";
}
