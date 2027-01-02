// The "MB" mark: one set of strokes, drawn as an SVG in the header and as glowing tubes in the 3D scene.
// Units: y is up, letter height is 2. Each stroke is a polyline ("L") or a stem-to-stem bowl ("bowl").
export type Stroke = { line: [number, number][] } | { bowl: { x: number; y0: number; y1: number; reach: number } };
export const STROKES: Stroke[] = [
  { line: [[0, 2], [0, 0]] },
  { line: [[0, 2], [0.86, 0.82]] },
  { line: [[0.86, 0.82], [1.72, 2]] },
  { line: [[1.72, 2], [1.72, 0]] },
  { bowl: { x: 1.72, y0: 1.06, y1: 2, reach: 0.46 } },
  { bowl: { x: 1.72, y0: 0, y1: 1.06, reach: 0.58 } },
];
export const MARK_W = 2.83;
export const MARK_R = 0.2;

/** SVG path data for the whole mark, in a viewBox of `-0.25 -0.25 3.35 2.5`. */
export const markPath = STROKES.map((s) => {
  if ("line" in s) return "M" + s.line.map(([x, y]) => `${x} ${2 - y}`).join("L");
  const { x, y0, y1, reach } = s.bowl;
  const r = (y1 - y0) / 2;
  return `M${x} ${2 - y1}H${x + reach}A${r} ${r} 0 0 1 ${x + reach} ${2 - y0}H${x}`;
}).join("");
