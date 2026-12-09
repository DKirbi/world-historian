import { describe, expect, it } from 'vitest';
import { projectStats } from 'virtual:story-packs';
import en from '@/i18n/messages/en.json';
import sl from '@/i18n/messages/sl.json';
import { RESEARCH_LOG } from '../log';

const CATALOGUES: Record<string, Record<string, string>> = { en, sl };

describe('About page', () => {
  it('counts the figures from the data', () => {
    expect(projectStats.regions).toBe(5);
    expect(projectStats.columns).toBeGreaterThanOrEqual(190);
    expect(projectStats.records).toBeGreaterThan(projectStats.added + projectStats.cultures);
    expect(projectStats.events).toBeGreaterThan(4000);
    expect(projectStats.citedEras).toBeGreaterThan(0);
    expect([projectStats.from, projectStats.to]).toEqual([-3400, 2024]);
    expect(projectStats.stories).toBeGreaterThan(5000);
    expect(projectStats.storyWords).toBeGreaterThan(projectStats.stories * 50);
    expect(projectStats.translations).toBeGreaterThan(4000);
    expect(projectStats.translationWords).toBeGreaterThan(projectStats.translations * 30);
  });
  it('has a line for every day of the research log, in date order', () => {
    expect([...RESEARCH_LOG]).toEqual([...RESEARCH_LOG].sort());
    for (const [lang, cat] of Object.entries(CATALOGUES))
      for (const day of RESEARCH_LOG) expect(cat[`about.log.${day}`], `${lang} ${day}`).toBeTruthy();
    // and no line for a day the log does not show
    const days = new Set<string>(RESEARCH_LOG);
    for (const key of Object.keys(en).filter((k) => /^about\.log\.\d{4}-/.test(k))) expect(days.has(key.slice(10))).toBe(true);
  });
});
