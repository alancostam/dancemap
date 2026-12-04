/** Minúsculas e sem acentos, para busca textual. Sem dependências: serve no servidor e no navegador. */
export function normalizeText(s: string): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}
