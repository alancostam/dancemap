import Link from "next/link";
import { Rule } from "./brand-graphics";

/** Título de seção: caixa alta, negrito, com régua pontilhada (estilo editorial). */
export function SectionHeading({
  children,
  id,
  action,
  as: Tag = "h2",
  size = "md",
}: {
  children: React.ReactNode;
  id?: string;
  action?: { href: string; label: string };
  as?: "h1" | "h2" | "h3";
  /** "lg": título de abertura de página, bem maior que os de seção. */
  size?: "md" | "lg";
}) {
  const sizes = size === "lg" ? "text-4xl leading-[0.9] md:text-6xl" : "text-xl leading-none md:text-2xl";
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-end justify-between gap-3">
        <Tag id={id} className={`font-bold uppercase tracking-tight ${sizes}`}>
          {children}
        </Tag>
        {action && <PillLink href={action.href}>{action.label}</PillLink>}
      </div>
      <Rule />
    </div>
  );
}

/** Link secundário em pílula pequena (cinza). */
export function PillLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="shrink-0 bg-black/10 px-3 py-1 text-xs hover:bg-black hover:text-white"
    >
      {children}
    </Link>
  );
}

/** Rótulo pequeno em caixa alta (metadados). */
export function Meta({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={`text-[11px] uppercase tracking-wider text-black/60 ${className}`}>{children}</p>
  );
}
