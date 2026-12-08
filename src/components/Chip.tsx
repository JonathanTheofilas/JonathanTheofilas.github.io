/**
 * A pixel poker chip, built from a 16 x 16 grid by distance from the centre:
 * a dark rim, a body in the chip colour with light edge spots, a dashed inner
 * ring and a plain centre. Colours come from CSS (`--chip`, `--chip-spot`,
 * `--chip-rim`) through currentColor-style class fills.
 */

const N = 16;

type Tone = "rim" | "body" | "spot" | "ring";

const pixels: { x: number; y: number; tone: Tone }[] = (() => {
  const out: { x: number; y: number; tone: Tone }[] = [];
  const c = (N - 1) / 2;
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const dx = x - c;
      const dy = y - c;
      const r = Math.hypot(dx, dy);
      if (r > 7.9) continue;
      const angle = Math.atan2(dy, dx) + Math.PI;
      const sector = Math.floor((angle / (Math.PI * 2)) * 8) % 2;
      let tone: Tone = "body";
      if (r > 6.9) tone = "rim";
      else if (r > 5.2 && sector === 0) tone = "spot";
      else if (r > 3.6 && r <= 4.6 && (x + y) % 2 === 0) tone = "ring";
      out.push({ x, y, tone });
    }
  }
  return out;
})();

export function Chip({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox={`0 0 ${N} ${N}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
    >
      {pixels.map((p) => (
        <rect key={`${p.x}-${p.y}`} x={p.x} y={p.y} width={1} height={1} className={`chip__${p.tone}`} />
      ))}
    </svg>
  );
}
