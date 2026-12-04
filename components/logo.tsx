import {
  LOGO_PATH,
  LOGO_SYMBOL_VIEWBOX,
  LOGO_VIEWBOX,
  STROKE_TRANSFORM,
  SYMBOL_PATH,
  SYMBOL_STROKE,
  TEXT_PATH,
} from "@/lib/logo-path";

/** Logo Dance Map em vetor; herda a cor do texto (use text-sage sobre o verde). */
export function Logo({
  className = "",
  symbolOnly = false,
  title = "Dance Map",
  draw,
}: {
  className?: string;
  symbolOnly?: boolean;
  title?: string;
  /** Id único da máscara: com ele, o traço do símbolo se desenha ao carregar e o texto entra depois. */
  draw?: string;
}) {
  return (
    <svg
      viewBox={symbolOnly ? LOGO_SYMBOL_VIEWBOX : LOGO_VIEWBOX}
      role="img"
      aria-label={title}
      className={className}
    >
      {draw ? (
        <>
          <mask id={draw} maskUnits="userSpaceOnUse">
            <path
              d={SYMBOL_STROKE}
              transform={STROKE_TRANSFORM}
              pathLength={1}
              fill="none"
              stroke="#fff"
              strokeWidth={110}
              strokeLinecap="square"
              strokeLinejoin="miter"
              className="logo-draw-stroke"
            />
          </mask>
          <path fill="currentColor" d={SYMBOL_PATH} mask={`url(#${draw})`} />
          {!symbolOnly && <path fill="currentColor" fillRule="evenodd" d={TEXT_PATH} className="logo-draw-text" />}
        </>
      ) : (
        <path fill="currentColor" fillRule="evenodd" d={LOGO_PATH} />
      )}
    </svg>
  );
}
