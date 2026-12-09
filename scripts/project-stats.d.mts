export interface ProjectStats {
  /** Regions built (each with its `_index.json`). */
  regions: number;
  /** Country columns across all regions. */
  columns: number;
  /** Distinct states and cultures shown in at least one column. */
  records: number;
  /** Of those, states added from Wikidata / Wikipedia because the map source lacks them. */
  added: number;
  /** Of those, archaeological cultures from Wikipedia's lists. */
  cultures: number;
  /** Distinct key events placed in at least one column. */
  events: number;
  /** Eras dated by a cited periodization (not the region's period bins). */
  citedEras: number;
  /** First and last year on the chart. */
  from: number;
  to: number;
  /** Stories with stored English Wikipedia text, and its words. */
  stories: number;
  storyWords: number;
  /** Stored Slovenian translations, and their words. */
  translations: number;
  translationWords: number;
}
export declare function projectStats(dataDir: string): ProjectStats;
