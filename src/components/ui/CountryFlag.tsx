import { useEffect, useState, type ComponentType, type SVGProps } from 'react';
import { laneFlags } from '@/data/countryFlags';
import s from './CountryFlag.module.scss';

type FlagSet = Record<string, ComponentType<SVGProps<SVGSVGElement>>>;

// The flag set (about 180 kB of SVG, 47 kB gzipped) loads once, after the chart, in its own chunk.
let flagSet: FlagSet | null = null;
let loading: Promise<FlagSet> | null = null;
const loadFlags = () =>
  (loading ??= import('country-flag-icons/react/3x2').then((m) => (flagSet = m as unknown as FlagSet)));

function useFlagSet(): FlagSet | null {
  const [set, setSet] = useState(flagSet);
  useEffect(() => {
    if (set) return;
    let live = true;
    void loadFlags().then((m) => live && setSet(m));
    return () => {
      live = false;
    };
  }, [set]);
  return set;
}

interface Props {
  /** The column whose country (or countries) to show. */
  laneId: string;
  /** sm: 16 × 11 for column heads and lists; md: 21 × 14 for the year list. */
  size?: 'sm' | 'md';
  /** Shown when the column deliberately has no flag (Western Sahara). */
  noFlagLabel?: string;
  className?: string;
}

/**
 * Today's flag of the country behind a column, in full colour: the one place where vivid colour is used,
 * so it reads as "today" against the chart's pastel past. Decorative next to the country's name, so it is
 * hidden from screen readers. Columns of several island countries show up to three flags, stacked.
 */
export function CountryFlag({ laneId, size = 'sm', noFlagLabel, className }: Props) {
  const codes = laneFlags(laneId);
  const set = useFlagSet();
  if (!codes) return null;
  const cls = [s.flag, s[size], className].filter(Boolean).join(' ');
  if (codes.length === 0) {
    return <span className={`${cls} ${s.none}`} title={noFlagLabel} aria-hidden="true" />;
  }
  const shown = codes.slice(0, 3);
  return (
    <span className={codes.length > 1 ? `${cls} ${s.stack}` : cls} data-count={shown.length} aria-hidden="true">
      {shown.map((code) => {
        const Flag = set?.[code];
        return Flag ? <Flag key={code} className={s.svg} focusable="false" /> : <span key={code} className={s.svg} />;
      })}
    </span>
  );
}
