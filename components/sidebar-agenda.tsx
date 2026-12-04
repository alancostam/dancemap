import Link from "next/link";
import { connection } from "next/server";
import { copy } from "@/lib/copy";
import { getEvents } from "@/lib/data";
import { agendaListHref } from "@/lib/filters";
import { CountUp } from "./count-up";

/**
 * Resumo vivo da agenda na barra lateral do desktop: quantos eventos há nos
 * próximos 7 dias e as cidades com eventos, cada uma levando ao filtro.
 */
export async function SidebarAgenda() {
  await connection();
  const now = new Date();
  const [upcoming, week] = await Promise.all([getEvents({}, now), getEvents({ data: "7-dias" }, now)]);
  if (upcoming.length === 0) return null;

  const counts = new Map<string, { name: string; uf: string; n: number }>();
  for (const e of upcoming) {
    const c = counts.get(e.city.slug) ?? { name: e.city.name, uf: e.city.uf, n: 0 };
    c.n += 1;
    counts.set(e.city.slug, c);
  }
  const cities = [...counts.entries()].sort((a, b) => b[1].n - a[1].n || a[1].name.localeCompare(b[1].name, "pt-BR")).slice(0, 8);

  return (
    <div className="flex flex-col gap-6">
      {week.length > 0 && (
        <Link href={agendaListHref({ data: "7-dias" })} className="group flex flex-col gap-1">
          <span className="text-6xl leading-[0.8] tracking-tight text-green">
            <CountUp value={week.length} />
          </span>
          <span className="text-sm leading-snug group-hover:underline">{copy.sidebar.week(week.length)}</span>
        </Link>
      )}
      <div className="flex flex-col gap-2">
        <p className="text-[11px] uppercase tracking-wider text-black/60">{copy.sidebar.cities}</p>
        <ul className="flex flex-col">
          {cities.map(([slug, c]) => (
            <li key={slug} className="border-t border-dotted border-black last:border-b">
              <Link href={agendaListHref({ cidade: slug })} className="flex items-baseline justify-between gap-2 py-1.5 text-sm hover:underline">
                <span className="truncate">{c.name} · {c.uf}</span>
                <span className="tabular-nums text-black/60">{c.n}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
