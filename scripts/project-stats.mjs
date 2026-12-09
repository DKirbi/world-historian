// The project's figures as the About page prints them, counted from the data at build time so the page never
// states a number the data no longer has. Used by vite.config.ts (virtual:story-packs, `projectStats`).
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { REGIONS } from './story-keys.mjs';

const J = (p) => JSON.parse(readFileSync(p, 'utf8'));
const words = (paragraphs) => (paragraphs ?? []).join(' ').split(/\s+/).filter(Boolean).length;

/** Units of every non-underscore JSON file in a folder, merged by key (a unit shared by regions counts once). */
function unitsIn(dir) {
  const units = new Map();
  if (!existsSync(dir)) return units;
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.json') && !x.startsWith('_')))
    for (const [k, u] of Object.entries(J(`${dir}/${f}`).units ?? {})) units.set(k, u);
  return units;
}

export function projectStats(dataDir) {
  const records = new Set();
  const events = new Set();
  const added = new Set();
  const cultures = new Set();
  let regions = 0;
  let columns = 0;
  let citedEras = 0;
  let from = Infinity;
  let to = -Infinity;

  for (const region of REGIONS) {
    const index = `${dataDir}/${region}/_index.json`;
    if (!existsSync(index)) continue;
    regions += 1;
    columns += J(index).lanes.length;
    for (const p of J(`${dataDir}/${region}/_polities.json`).polities) {
      if (p.supplement) added.add(p.id);
      if (p.culture) cultures.add(p.id);
    }
    citedEras += J(`${dataDir}/${region}/_eras.json`).eras.filter((e) => e.cite && e.basis !== 'period-bin').length;
    for (const lane of readdirSync(`${dataDir}/${region}`, { withFileTypes: true }).filter((d) => d.isDirectory()))
      for (const f of readdirSync(`${dataDir}/${region}/${lane.name}`)) {
        const file = J(`${dataDir}/${region}/${lane.name}/${f}`);
        for (const s of file.spans ?? []) {
          records.add(s.id);
          from = Math.min(from, s.from);
          to = Math.max(to, s.to);
        }
        for (const e of file.events ?? []) events.add(e.id);
      }
  }

  const stories = [...unitsIn(`${dataDir}/stories/en`).values()].filter((u) => u.paragraphs?.length);
  const translations = [...unitsIn(`${dataDir}/translations/sl`).values()];

  return {
    regions,
    columns,
    records: records.size,
    added: [...added].filter((id) => records.has(id)).length,
    cultures: [...cultures].filter((id) => records.has(id)).length,
    events: events.size,
    citedEras,
    from,
    to,
    stories: stories.length,
    storyWords: stories.reduce((n, u) => n + words(u.paragraphs), 0),
    translations: translations.length,
    translationWords: translations.reduce((n, u) => n + words(u.paragraphs), 0),
  };
}
