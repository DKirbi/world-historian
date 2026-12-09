// Gives every polity one of the chart's pastel hues, the same in every column and every region, so an
// empire reads as one colour wherever it held land (Law of Similarity) while the states it borders on
// the chart get other hues. Writes src/data/polity-hues.json: { id: hue index }.
//
//   node scripts/gen-colors.mjs
//
// The hues are a colouring of a conflict graph over all five regions:
//  - two polities in one column whose years overlap are drawn side by side (weight 6);
//  - two polities in one column, one following the other within 40 years, touch end to start (weight 4);
//  - two polities in neighbouring columns (default column order) whose years overlap sit side by side
//    at the Empires and States levels (weight 2).
// Each weight is tripled between two major states (tier 1) and doubled up to tier 2, since detail-level states
// (tier 3) are many: up to 30 overlap in one column, more than there are hues.
// Hues next to each other on the wheel cost a quarter of the weight, so neighbours differ clearly (a
// higher share leaves more neighbours with the very same hue).
// Larger polities are coloured first (lane-years, weighted by tier); each takes the hue with the least
// conflict, then the least used, then a stable hash of its id; then each moves to a hue with less conflict
// while one exists. Run it after a data rebuild.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';

export const HUES = 12;
const REGIONS = ['europe', 'americas', 'oceania', 'africa-middle-east', 'asia'];
const TOUCH = 40;
/** Share of the weight that a neighbour's hue next on the wheel costs (pastel neighbours look alike). */
const NEAR = 0.25;
const TIER_W = { 1: 3, 2: 2, 3: 1 };

const read = (p) => JSON.parse(readFileSync(p, 'utf8'));
const hash = (s) => parseInt(createHash('sha1').update(s).digest('hex').slice(0, 8), 16);

export function loadLanes(dataDir = 'data') {
  const out = []; // per region: [{ id, spans: [...] }] in column order
  for (const r of REGIONS) {
    const idxPath = `${dataDir}/${r}/_index.json`;
    if (!existsSync(idxPath)) continue;
    const idx = read(idxPath);
    const lanes = [...idx.lanes].sort((a, b) => a.order - b.order);
    out.push(
      lanes.map((lane) => {
        const seen = new Set();
        const spans = [];
        for (const period of lane.periods) {
          const f = `${dataDir}/${r}/${lane.id}/${period}.json`;
          if (!existsSync(f)) continue;
          for (const s of read(f).spans) {
            const key = `${s.id}|${s.from}`;
            if (seen.has(key)) continue;
            seen.add(key);
            spans.push(s);
          }
        }
        return { id: lane.id, spans: spans.sort((a, b) => a.from - b.from) };
      }),
    );
  }
  return out;
}

export function conflictGraph(regions) {
  const weight = new Map(); // polity → importance
  const edges = new Map(); // polity → Map(polity → weight)
  const add = (a, b, w) => {
    if (a === b) return;
    for (const [x, y] of [
      [a, b],
      [b, a],
    ]) {
      const m = edges.get(x) ?? edges.set(x, new Map()).get(x);
      m.set(y, Math.max(m.get(y) ?? 0, w));
    }
  };
  for (const lanes of regions) {
    lanes.forEach((lane, i) => {
      const { spans } = lane;
      for (const s of spans) {
        weight.set(s.id, (weight.get(s.id) ?? 0) + (s.to - s.from + 1) * TIER_W[s.tier]);
        edges.get(s.id) ?? edges.set(s.id, new Map());
      }
      for (let a = 0; a < spans.length; a++) {
        for (let b = a + 1; b < spans.length; b++) {
          const x = spans[a];
          const y = spans[b];
          if (y.from > x.to + TOUCH) continue; // sorted by start, but a long x may still overlap later ys
          const f = 4 - Math.max(x.tier, y.tier); // 3 between major states, 1 where a detail-level state is involved
          if (y.from <= x.to) add(x.id, y.id, 6 * f);
          else add(x.id, y.id, 4 * f);
        }
      }
      const next = lanes[i + 1];
      if (!next) return;
      for (const x of spans)
        for (const y of next.spans)
          if (x.from <= y.to && y.from <= x.to) add(x.id, y.id, 2 * (4 - Math.max(x.tier, y.tier)));
    });
  }
  return { weight, edges };
}

export function assignHues({ weight, edges }, hues = HUES) {
  const order = [...weight.keys()].sort((a, b) => weight.get(b) - weight.get(a) || (a < b ? -1 : 1));
  const hue = new Map();
  const used = new Array(hues).fill(0);
  for (const id of order) {
    const cost = new Array(hues).fill(0);
    for (const [other, w] of edges.get(id) ?? []) {
      const h = hue.get(other);
      if (h === undefined) continue;
      cost[h] += w;
      cost[(h + 1) % hues] += w * NEAR;
      cost[(h + hues - 1) % hues] += w * NEAR;
    }
    const start = hash(id) % hues;
    let best = -1;
    for (let k = 0; k < hues; k++) {
      const h = (start + k) % hues;
      if (best < 0 || cost[h] < cost[best] || (cost[h] === cost[best] && used[h] < used[best])) best = h;
    }
    hue.set(id, best);
    used[best] += 1;
  }
  // Local search: move a polity to another hue while that lowers its conflict, until nothing moves.
  const costOf = (id, h) => {
    let c = 0;
    for (const [other, w] of edges.get(id) ?? []) {
      const o = hue.get(other);
      if (o === h) c += w;
      else if (o === (h + 1) % hues || o === (h + hues - 1) % hues) c += w * NEAR;
    }
    return c;
  };
  for (let pass = 0; pass < 20; pass++) {
    let moved = 0;
    for (const id of order) {
      const cur = hue.get(id);
      let best = cur;
      let bestCost = costOf(id, cur);
      for (let h = 0; h < hues; h++) {
        const c = costOf(id, h);
        if (c < bestCost - 1e-9) {
          best = h;
          bestCost = c;
        }
      }
      if (best !== cur) {
        hue.set(id, best);
        moved += 1;
      }
    }
    if (!moved) break;
  }
  return hue;
}

/** Pairs of conflicting polities that ended up with the same hue, weighted. */
export function clashes({ edges }, hue) {
  let n = 0;
  let w = 0;
  for (const [a, m] of edges)
    for (const [b, x] of m)
      if (a < b && hue.get(a) === hue.get(b)) {
        n += 1;
        w += x;
      }
  return { n, w };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const graph = conflictGraph(loadLanes());
  const hue = assignHues(graph);
  const out = Object.fromEntries([...hue].sort(([a], [b]) => (a < b ? -1 : 1)));
  writeFileSync('src/data/polity-hues.json', JSON.stringify(out) + '\n');
  const c = clashes(graph, hue);
  const per = new Array(HUES).fill(0);
  for (const h of hue.values()) per[h] += 1;
  console.log(
    `src/data/polity-hues.json: ${hue.size} polities; same-hue neighbours: ${c.n}; per hue: ${per.join(' ')}`,
  );
}
