import s from './Spinner.module.scss';

interface SpinnerProps {
  /** What is loading, shown next to the ring and announced to screen readers. */
  label: string;
  /**
   * sm: a 16 px ring in line with its label, for a line of text (the story drawer, the phone card).
   * lg: a 32 px ring above its label, centred in an empty area (the chart while a region loads).
   */
  size?: 'sm' | 'lg';
  className?: string;
}

/**
 * The one loading indicator: a ring that turns while data is fetched, always with a label saying what is
 * loading. index.html draws the same ring (the boot loader) until the app's script has run.
 */
export function Spinner({ label, size = 'sm', className }: SpinnerProps) {
  return (
    <span role="status" className={[s.spinner, s[size], className].filter(Boolean).join(' ')}>
      <svg className={s.ring} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <circle className={s.track} cx="12" cy="12" r="10" />
        <circle className={s.arc} cx="12" cy="12" r="10" pathLength="100" />
      </svg>
      <span>{label}</span>
    </span>
  );
}
