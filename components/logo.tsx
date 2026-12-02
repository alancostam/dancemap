import { LOGO_PATH, LOGO_SYMBOL_VIEWBOX, LOGO_VIEWBOX } from "@/lib/logo-path";

/** Logo Dance Map em vetor; herda a cor do texto (use text-sage sobre o verde). */
export function Logo({
  className = "",
  symbolOnly = false,
  title = "Dance Map",
}: {
  className?: string;
  symbolOnly?: boolean;
  title?: string;
}) {
  return (
    <svg
      viewBox={symbolOnly ? LOGO_SYMBOL_VIEWBOX : LOGO_VIEWBOX}
      role="img"
      aria-label={title}
      className={className}
    >
      <path fill="currentColor" fillRule="evenodd" d={LOGO_PATH} />
    </svg>
  );
}
