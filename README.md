# DanceMap

Descoberta de eventos de música eletrônica no Brasil. Regras do projeto em [`CLAUDE.md`](./CLAUDE.md).

## Desenvolvimento

```bash
npm install
npm run dev
```

- Dados: `data/demo-events.json`, lido apenas por `lib/data.ts` (troca futura para o Supabase muda só esse arquivo). Descrições com no máximo 800 caracteres; o build falha se passar.
- Mapa: MapLibre (`react-map-gl/maplibre`) com o estilo gratuito Positron do OpenFreeMap. Outro estilo pode ser definido em `NEXT_PUBLIC_MAP_STYLE_URL`. O worker do MapLibre é copiado para `public/maplibre/` em `predev`/`prebuild`.
- Antes de publicar: `npm run build` e `npm run lint`.
