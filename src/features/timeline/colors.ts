import type { Span } from '@/data/types';
import POLITY_HUES from '@/data/polity-hues.json';

/** Number of pastel hues (--h0-* … --h11-* in styles/tokens.scss). */
export const HUE_COUNT = 12;

const hues = POLITY_HUES as Record<string, number>;

/**
 * A state's hue: the same in every country and region (scripts/gen-colors.mjs colours the chart so that
 * states drawn next to each other differ). A state the file does not know yet gets a stable hue from its id.
 */
export function polityHue(id: string): number {
  const h = hues[id];
  if (h !== undefined) return h;
  let x = 0;
  for (let i = 0; i < id.length; i++) x = (x * 31 + id.charCodeAt(i)) >>> 0;
  return x % HUE_COUNT;
}

/** A pastel step of a hue: 1–3 share of the country, u unmapped, e1 / e2 the tones of an area's eras. */
export const hueVar = (hue: number, step: '1' | '2' | '3' | 'u' | 'e1' | 'e2') => `var(--h${hue}-${step})`;

/**
 * Fill and label colour for a block. A state keeps its hue in every country, so an empire reads as one
 * colour across the columns it held; the depth of the hue is its share of this country. A state whose
 * territory is not mapped (or a culture) is the palest step of its hue, with a dashed edge drawn on top.
 * The state whose story is open is painted in the one vivid selection colour in every country.
 */
export function blockColors(span: Span, selected = false) {
  if (selected) return { fill: 'var(--sel)', ink: 'var(--sel-ink)' };
  const hue = polityHue(span.id);
  if (span.extent === 'unknown') return { fill: hueVar(hue, 'u'), ink: 'var(--pastel-ink)' };
  return { fill: hueVar(hue, String(span.tier) as '1' | '2' | '3'), ink: 'var(--pastel-ink)' };
}
