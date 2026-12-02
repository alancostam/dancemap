# Dance Map

Descoberta de eventos de música eletrônica no Brasil. Regras do projeto em [`CLAUDE.md`](./CLAUDE.md).

## Desenvolvimento

```bash
npm install
npm run dev
```

- Dados: `data/demo-events.json`, lido apenas por `lib/data.ts` (troca futura para o Supabase muda só esse arquivo). Descrições com no máximo 800 caracteres; o build falha se passar.
- Mapa: MapLibre (`react-map-gl/maplibre`) com o estilo gratuito Positron do OpenFreeMap. Outro estilo pode ser definido em `NEXT_PUBLIC_MAP_STYLE_URL`. O worker do MapLibre é copiado para `public/maplibre/` em `predev`/`prebuild`.
- Rotas: `/` Explorar, `/agenda` (lista por data com filtros na URL), `/cidade/[slug]` e `/genero/[slug]` (indexáveis só com 3+ eventos futuros reais; `sitemap.xml` segue a mesma regra), `/evento/[slug]` (metadados, imagem OG, JSON-LD `MusicEvent`, WhatsApp), `/r/evento/[eventId]` e `/r/[offerId]` (registram o clique e redirecionam ao link oficial; sem link, voltam à página do evento).
- URL pública: `NEXT_PUBLIC_SITE_URL` ou, na Vercel, `VERCEL_PROJECT_PRODUCTION_URL`.
- Antes de publicar: `npm run build` e `npm run lint`.
