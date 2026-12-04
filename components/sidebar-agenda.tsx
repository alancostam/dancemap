import Link from "next/link";
import { connection } from "next/server";
import { copy } from "@/lib/copy";
import { getEvents } from "@/lib/data";
import { agendaListHref, exploreHref } from "@/lib/filters";
import { UF_NAMES, stateFocus } from "@/lib/ufs";
import { CountUp } from "./count-up";

/**
 * Resumo vivo da agenda na barra lateral do desktop: quantos eventos há nos
 * próximos 7 dias e os estados com eventos, cada um levando ao mapa do estado.
 */
export async function SidebarAgenda() {
  await connection();
  const now = new Date();
  const [upcoming, week] = await Promise.all([getEvents({}, now), getEvents({ data: "7-dias" }, now)]);
  if (upcoming.length === 0) return null;

  const counts = new Map<string, number>();
  for (const e of upcoming) counts.set(e.city.uf, (counts.get(e.city.uf) ?? 0) + 1);
  const states = [...counts.entries()]
    .map(([uf, n]) => ({ uf, n, name: UF_NAMES[uf] ?? uf }))
    .sort((a, b) => b.n - a.n || a.name.localeCompare(b.name, "pt-BR"))
    .slice(0, 8);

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
        <p className="text-[11px] uppercase tracking-wider text-black/60">{copy.sidebar.states}</p>
        <ul className="flex flex-col">
          {states.map((s) => (
            <li key={s.uf} className="border-t border-dotted border-black last:border-b">
              <Link href={exploreHref({ foco: stateFocus(s.uf) })} className="flex items-baseline justify-between gap-2 py-1.5 text-sm hover:underline">
                <span className="truncate">{s.name}</span>
                <span className="tabular-nums text-black/60">{s.n}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
