import { Rule } from "./brand-graphics";

/** Página de texto institucional: título grande, seções com rótulo à esquerda. */
export function TextPage({
  title,
  lead,
  note,
  sections,
  children,
}: {
  title: string;
  lead?: string;
  note?: string;
  sections: readonly { title: string; body: readonly string[] }[];
  children?: React.ReactNode;
}) {
  return (
    <main className="flex w-full flex-col gap-6 px-4 pb-16 pt-4 md:px-6">
      <header className="flex flex-col gap-3">
        <h1 className="text-[clamp(2rem,9vw,4.5rem)] font-bold uppercase leading-[0.9] tracking-tight">{title}</h1>
        {lead && <p className="max-w-3xl text-xl leading-snug md:text-2xl">{lead}</p>}
        {note && <p className="text-[11px] uppercase tracking-wider text-black/60">{note}</p>}
      </header>
      <Rule />
      <div className="flex max-w-4xl flex-col">
        {sections.map((s) => (
          <section key={s.title} className="grid gap-2 border-b border-dotted border-black py-5 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-8">
            <h2 className="text-base font-bold uppercase leading-tight tracking-tight">{keepCase(s.title)}</h2>
            <div className="flex flex-col gap-3 text-lg leading-snug">
              {s.body.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </section>
        ))}
        {children}
      </div>
    </main>
  );
}

/** Nomes que mantêm a grafia própria mesmo em títulos em caixa alta (ex.: BnL). */
const KEEP_CASE = /(BnL)/;
function keepCase(text: string) {
  return text.split(KEEP_CASE).map((part, i) =>
    KEEP_CASE.test(part) ? (
      <span key={i} className="normal-case">
        {part}
      </span>
    ) : (
      part
    ),
  );
}
