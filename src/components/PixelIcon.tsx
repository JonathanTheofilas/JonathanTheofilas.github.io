import type { SuitId } from "../content/projects";

/**
 * Pixel icons drawn from text grids: "#" is a lit pixel, "." is empty.
 * Each row becomes runs of <rect>, rendered with crisp edges so they stay
 * pixels at any size. One family, one source, no icon library.
 */
const ART = {
  gear: [
    ".....#.....",
    "..#.###.#..",
    ".#########.",
    "..#######..",
    ".###...###.",
    "####...####",
    ".###...###.",
    "..#######..",
    ".#########.",
    "..#.###.#..",
    ".....#.....",
  ],
  cloud: [
    "...........",
    "...........",
    "......###..",
    "..##.#####.",
    ".#########.",
    "###########",
    "###########",
    ".#########.",
    "...........",
    "...........",
    "...........",
  ],
  spark: [
    ".....#.....",
    ".....#.....",
    "....###....",
    "....###....",
    "..#######..",
    "###########",
    "..#######..",
    "....###....",
    "....###....",
    ".....#.....",
    ".....#.....",
  ],
  visor: [
    "...........",
    "...........",
    "...........",
    ".#########.",
    "###########",
    "##..###..##",
    "##..###..##",
    "###########",
    ".###...###.",
    "...........",
    "...........",
  ],
  pause: [
    "##.##",
    "##.##",
    "##.##",
    "##.##",
    "##.##",
  ],
  play: [
    "#....",
    "###..",
    "#####",
    "###..",
    "#....",
  ],
} as const;

export type IconName = keyof typeof ART;

export const suitIcon: Record<SuitId, IconName> = {
  systems: "gear",
  cloud: "cloud",
  data: "spark",
  reality: "visor",
};

const cache = new Map<IconName, { w: number; h: number; runs: [number, number, number][] }>();

function runsFor(name: IconName) {
  let hit = cache.get(name);
  if (hit) return hit;
  const rows = ART[name];
  const runs: [number, number, number][] = [];
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      if (row[x] === "#") {
        let end = x;
        while (end < row.length && row[end] === "#") end++;
        runs.push([x, y, end - x]);
        x = end;
      } else {
        x++;
      }
    }
  });
  hit = { w: rows[0].length, h: rows.length, runs };
  cache.set(name, hit);
  return hit;
}

export function PixelIcon({
  name,
  className,
  label,
}: {
  name: IconName;
  className?: string;
  /** when given, the icon is announced; otherwise it is decorative */
  label?: string;
}) {
  const { w, h, runs } = runsFor(name);
  return (
    <svg
      className={className}
      viewBox={`0 0 ${w} ${h}`}
      shapeRendering="crispEdges"
      fill="currentColor"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      {runs.map(([x, y, len]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={len} height={1} />
      ))}
    </svg>
  );
}
