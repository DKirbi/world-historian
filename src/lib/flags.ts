import type { FlagRun, Year } from '@/data/types';

/** The flag shown for a polity in a year: the run that covers it, if any (runs are sorted and do not overlap). */
export function flagAt(runs: readonly FlagRun[] | undefined, year: Year): FlagRun | undefined {
  if (!runs) return undefined;
  let lo = 0;
  let hi = runs.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const r = runs[mid];
    if (year < r.from) hi = mid - 1;
    else if (year > r.to) lo = mid + 1;
    else return r;
  }
  return undefined;
}

/**
 * Wikimedia's thumbnail widths: other widths are rendered on demand and may be refused, so the chart asks
 * for one of these (60 px covers a 16–20 px flag on a 3× screen).
 */
export const THUMB_WIDTHS = [20, 40, 60, 120, 250] as const;

/** URL of a Commons file's thumbnail (an SVG flag is rendered as PNG). */
export function flagUrl(run: Pick<FlagRun, 'file' | 'dir'>, width: (typeof THUMB_WIDTHS)[number] = 60): string {
  const name = encodeURIComponent(run.file.replace(/ /g, '_'));
  const png = /\.svg$/i.test(run.file) ? '.png' : '';
  return `https://upload.wikimedia.org/wikipedia/commons/thumb/${run.dir}/${name}/${width}px-${name}${png}`;
}

/** The file's page on Wikimedia Commons, with its author and licence. */
export const flagPage = (run: Pick<FlagRun, 'file'>) =>
  `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(run.file.replace(/ /g, '_'))}`;
