import Link from "next/link";
import { organizerPath } from "@/lib/site";
import { normalizeText } from "@/lib/text";

/**
 * Selo do organizador: quadradinho verde em pixel + nome em caixa alta pequena.
 * No hover, o quadradinho vira um rastro em degraus e a régua sob o nome se completa.
 * `tone="light"` para uso sobre o verde (sálvia).
 */
export function OrganizerSeal({
  slug,
  name,
  size = "md",
  tone = "dark",
  className = "",
}: {
  slug: string;
  name: string;
  size?: "sm" | "md";
  tone?: "dark" | "light";
  className?: string;
}) {
  const text = size === "sm" ? "text-[11px]" : "text-[13px]";
  const glyph = size === "sm" ? "-ml-[7px] h-[7px] w-[11px]" : "-ml-[10px] h-[10px] w-[15px]";
  return (
    <Link
      href={organizerPath(slug)}
      className={`org-seal group/org inline-flex items-baseline gap-1.5 font-bold uppercase tracking-[0.08em] ${text} ${
        tone === "light" ? "text-sage" : "text-black"
      } ${className}`}
    >
      {/* 3 módulos em degrau; em repouso só o último aparece. */}
      <svg aria-hidden="true" viewBox="0 0 3 2" shapeRendering="crispEdges" className={`${glyph} shrink-0 self-center`}>
        <rect x="0" y="1" width="1.06" height="1.06" className={`org-seal-px org-seal-px-1 ${tone === "light" ? "fill-sage" : "fill-green"}`} />
        <rect x="1" y="1" width="1.06" height="1.06" className={`org-seal-px org-seal-px-2 ${tone === "light" ? "fill-sage" : "fill-green"}`} />
        <rect x="2" y="0" width="1.06" height="1.06" className={tone === "light" ? "fill-sage" : "fill-green"} />
      </svg>
      <span className="org-seal-name">{name}</span>
    </Link>
  );
}

/**
 * Linha "Por <selo> e <selo>" para cards. Organizador com o mesmo nome do local
 * (o clube que produz a própria noite) fica de fora, para não repetir o card.
 */
export function OrganizerLine({
  organizers: all,
  venue,
  tone = "dark",
  className = "",
}: {
  organizers: { slug: string; name: string }[];
  venue?: string | null;
  tone?: "dark" | "light";
  className?: string;
}) {
  const v = venue ? normalizeText(venue) : null;
  const organizers = all.filter((o) => normalizeText(o.name) !== v);
  if (organizers.length === 0) return null;
  return (
    <p className={`flex flex-wrap items-baseline gap-x-1.5 gap-y-1 text-[11px] ${tone === "light" ? "text-sage" : "text-black/60"} ${className}`}>
      <span>Por</span>
      {organizers.map((o, i) => (
        <span key={o.slug} className="inline-flex items-baseline gap-1.5">
          {i > 0 && <span>e</span>}
          <OrganizerSeal slug={o.slug} name={o.name} size="sm" tone={tone} />
        </span>
      ))}
    </p>
  );
}
