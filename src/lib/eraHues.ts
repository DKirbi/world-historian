import type { Era } from '@/data/types';

/**
 * A pastel hue per culture area for the Eras level, so the periods of one area read as a group and
 * neighbouring areas differ (Law of Similarity). Two areas conflict when they share or border a column
 * and their years overlap or follow each other (a cited area and the period bins that continue it in the
 * same columns). Areas are taken in column order; each takes the hue with the least conflict, avoiding
 * the hues next to a neighbour's on the wheel, then the least used one.
 */
export function areaHues(eras: Era[], laneIndex: Map<string, number>, hues = 12): Map<string, number> {
  const areas = new Map<string, { cols: Set<number>; from: number; to: number; first: number }>();
  for (const e of eras) {
    const a = areas.get(e.area) ?? { cols: new Set<number>(), from: e.from, to: e.to, first: Infinity };
    for (const l of e.lanes) {
      const i = laneIndex.get(l);
      if (i === undefined) continue;
      a.cols.add(i);
      a.first = Math.min(a.first, i);
    }
    a.from = Math.min(a.from, e.from);
    a.to = Math.max(a.to, e.to);
    areas.set(e.area, a);
  }
  const ids = [...areas.keys()].sort(
    (x, y) => areas.get(x)!.first - areas.get(y)!.first || areas.get(x)!.from - areas.get(y)!.from || (x < y ? -1 : 1),
  );
  const near = (x: string, y: string) => {
    const a = areas.get(x)!;
    const b = areas.get(y)!;
    if (a.from > b.to + 1 || b.from > a.to + 1) return false;
    for (const c of a.cols) if (b.cols.has(c) || b.cols.has(c - 1) || b.cols.has(c + 1)) return true;
    return false;
  };
  const out = new Map<string, number>();
  const used = new Array<number>(hues).fill(0);
  ids.forEach((id, n) => {
    const cost = new Array<number>(hues).fill(0);
    for (const [other, h] of out) {
      if (!near(id, other)) continue;
      cost[h] += 4;
      cost[(h + 1) % hues] += 1;
      cost[(h + hues - 1) % hues] += 1;
    }
    // start the search at a hue that moves around the wheel with the column order, so areas side by side
    // in an empty neighbourhood still spread over the palette
    let best = -1;
    for (let k = 0; k < hues; k++) {
      const h = (n * 5 + k) % hues;
      if (best < 0 || cost[h] < cost[best] || (cost[h] === cost[best] && used[h] < used[best])) best = h;
    }
    out.set(id, best);
    used[best] += 1;
  });
  return out;
}
