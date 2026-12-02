export type Point = readonly [number, number];
const distance = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);

function samples(path: readonly Point[]) {
  const lengths = path.map((p, i) => i ? distance(p, path[i - 1]) : 0);
  const total = lengths.reduce((sum, length) => sum + length, 0);
  let i = 1;
  let walked = 0;
  return Array.from({ length: 13 }, (_, n): Point => {
    const at = total * n / 12;
    while (i < path.length - 1 && walked + lengths[i] < at) walked += lengths[i++];
    const t = lengths[i] ? (at - walked) / lengths[i] : 0;
    const [x, y] = path[i - 1];
    return [x + (path[i][0] - x) * t, y + (path[i][1] - y) * t];
  });
}

export function gradeStroke(input: readonly Point[], target: readonly Point[]) {
  if (input.length < 2 || target.length < 2 || [...input, ...target].some((p) => p.some((n) => !Number.isFinite(n)))) return false;
  const a = samples(input);
  const b = samples(target);
  if (distance(a[0], b[0]) > 135 || distance(a[12], b[12]) > 135) return false;
  return a.reduce((sum, point, i) => sum + distance(point, b[i]), 0) / a.length <= 100;
}
