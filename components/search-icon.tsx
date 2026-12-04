/** Lupa quadrada, no traço grosso e reto do símbolo da marca. Herda a cor do texto. */
export function SearchIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" aria-hidden="true" className={className}>
      <rect x="2.25" y="2.25" width="10.5" height="10.5" />
      <path d="M13.5 13.5 L17.75 17.75" />
    </svg>
  );
}
