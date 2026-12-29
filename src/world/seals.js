// Does something that stands on (x, y) cut the map in two? Then nobody may be solid there: people never shut a road
// (the child before the black door closed the shop's only way out). walk(x, y): can she walk on that tile, people aside?
// Pure: the scene (scene/things.js) and the tests use it.
const SIDES = [[0, -1], [1, 0], [0, 1], [-1, 0]];
export function seals(x, y, walk) {
  const here = (a, b) => (a !== x || b !== y) && walk(a, b);
  const around = SIDES.map(([dx, dy]) => [x + dx, y + dy]).filter(([a, b]) => here(a, b));
  if (around.length < 2) return false;
  const seen = new Set([`${around[0]}`]), q = [around[0]], want = new Set(around.slice(1).map(String));
  while (q.length && want.size) {
    const [a, b] = q.shift();
    for (const [dx, dy] of SIDES) {
      const n = [a + dx, b + dy], k = String(n);
      if (seen.has(k) || !here(...n)) continue;
      seen.add(k); want.delete(k); q.push(n);
    }
  }
  return want.size > 0;
}
