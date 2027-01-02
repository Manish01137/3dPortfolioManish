// The "MB" mark: one unbroken ribbon. The M's last stroke rises and folds over into the B, and the
// B's two bars are cut at the same angle, so every gap is parallel. One outline drives both the flat
// SVG (header, loader, icon) and the 3D metal version. Artwork units: 100 tall, y down.
type Pt = [number, number];
const arc = (cx: number, cy: number, r: number, from: number, to: number, n = 22): Pt[] =>
  Array.from({ length: n + 1 }, (_, i) => { const a = from + ((to - from) * i) / n; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
const Q = Math.PI / 2;
// where the two outer bowls meet
const U = { x: 138, y: 28, r: 28 }, D = { x: 140, y: 71, r: 29 };
const meet = (() => {
  const dx = D.x - U.x, dy = D.y - U.y, d = Math.hypot(dx, dy), a = (U.r ** 2 - D.r ** 2 + d * d) / (2 * d), h = Math.sqrt(U.r ** 2 - a * a);
  return [U.x + (a * dx) / d + (h * dy) / d, U.y + (a * dy) / d - (h * dx) / d] as Pt;
})();
const ang = (c: { x: number; y: number }, p: Pt) => Math.atan2(p[1] - c.y, p[0] - c.x);

export const OUTLINE: Pt[] = [
  [0, 100], [0, 0], [20, 0], [58, 52], [96, 0],
  ...arc(U.x, U.y, U.r, -Q, ang(U, meet)),
  ...arc(D.x, D.y, D.r, ang(D, meet), Q).slice(1),
  [57.5, 100], [72.5, 80],
  ...arc(139, 69.5, 10.5, Q, -Q, 16),
  [88.25, 59], [101.75, 41],
  ...arc(137, 30.5, 10.5, Q, -Q, 16),
  [106, 20], [58, 84], [20, 33], [20, 100],
];
export const MARK_ART_W = 169;
export const markPath = "M" + OUTLINE.map(([x, y]) => `${+x.toFixed(2)} ${+y.toFixed(2)}`).join("L") + "Z";
