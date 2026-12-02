// Geocodifica endereços de eventos com o Nominatim (OpenStreetMap).
// Uso: node scripts/geocode.mjs "Rua X, 123" "Cidade" "UF" [nome do local]
// Política do Nominatim: no máximo 1 consulta por segundo e identificação do app.
const [street, city, uf, venue] = process.argv.slice(2);
if (!city) {
  console.error('Uso: node scripts/geocode.mjs "<endereço>" "<cidade>" "<UF>" ["<local>"]');
  process.exit(1);
}
const UA = "dancemap-geocoder/1.0";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function query(params) {
  const url = new URL("https://nominatim.openstreetmap.org/search");
  for (const [k, v] of Object.entries({ ...params, countrycodes: "br", format: "jsonv2", addressdetails: "1", limit: "3" }))
    if (v) url.searchParams.set(k, v);
  const res = await fetch(url, { headers: { "User-Agent": UA, "Accept-Language": "pt-BR" } });
  if (!res.ok) throw new Error(`Nominatim HTTP ${res.status}`);
  await sleep(1100);
  return res.json();
}

const attempts = [];
if (street) attempts.push(["endereço", { street, city, state: uf }]);
if (venue) attempts.push(["local", { q: `${venue}, ${city}, ${uf}` }]);
if (street) attempts.push(["endereço livre", { q: `${street}, ${city}, ${uf}` }]);

for (const [kind, params] of attempts) {
  const results = await query(params);
  if (results.length) {
    const r = results[0];
    const a = r.address ?? {};
    const precision = a.house_number ? "exata (número)" : a.road ? "rua" : r.addresstype ?? r.type;
    console.log(JSON.stringify({ busca: kind, precisao: precision, lat: Number(r.lat), lng: Number(r.lon), encontrado: r.display_name }));
    process.exit(0);
  }
}
console.log(JSON.stringify({ precisao: "não encontrado" }));
