/**
 * Logo da BnL em vetor (redesenhado a partir do arquivo enviado), em uma cor só:
 * herda a cor do texto; as faixas cinza viram a mesma cor com transparência.
 */
export function BnlLogo({ className = "", title = "BnL" }: { className?: string; title?: string }) {
  return (
    <svg viewBox="25 28 1300 618" {...(title ? { role: "img", "aria-label": title } : { "aria-hidden": true })} className={className}>
      <g fill="currentColor">
        <rect x="25" y="28" width="138" height="610" />
        <path
          fillRule="evenodd"
          d="M302 128.5a258.5 258.5 0 1 1 0 517a258.5 258.5 0 1 1 0-517ZM301.5 257.5a129.5 129.5 0 1 0 0 259a129.5 129.5 0 1 0 0-259Z"
        />
        <path d="M552 128.5a258.5 258.5 0 0 1 0 517Z" />
        <path d="M803 128.5a258.5 258.5 0 0 1 0 517Z" />
        <rect x="1053" y="28" width="134" height="610" />
        <rect x="1187" y="28" width="69" height="610" opacity="0.75" />
        <rect x="1256" y="28" width="69" height="610" opacity="0.42" />
      </g>
    </svg>
  );
}
