/** URL pública do site, usada em metadados, JSON-LD e compartilhamento. */
export function siteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}

export function absoluteUrl(path: string): string {
  return `${siteUrl()}${path.startsWith("/") ? path : `/${path}`}`;
}

export const eventPath = (slug: string) => `/evento/${slug}`;
export const cityPath = (slug: string) => `/cidade/${slug}`;
export const genrePath = (slug: string) => `/genero/${slug}`;
export const organizerPath = (slug: string) => `/organizador/${slug}`;
