import { memo, useState } from 'react';
import type { FlagRun } from '@/data/types';
import { flagUrl } from '@/lib/flags';
import s from './Timeline.module.scss';

/** Box a flag is fitted into (3:2; wider or squarer flags keep their own shape inside it). */
export const FLAG_W = 16;
export const FLAG_H = 11;
/** How far the label moves right to make room for the flag. */
export const FLAG_INDENT = FLAG_W + 5;
/** Narrowest block that shows a flag: below this the name needs every pixel. */
export const FLAG_MIN_W = 56;

const failed = new Set<string>();

/**
 * A state's flag of those years, in front of its name in a block. The image is Wikimedia's thumbnail of the
 * Commons file Wikidata names; if it cannot load (offline, blocked), nothing is drawn.
 */
export const BlockFlag = memo(function BlockFlag({ run, x, y }: { run: FlagRun; x: number; y: number }) {
  const url = flagUrl(run);
  const [broken, setBroken] = useState(() => failed.has(url));
  if (broken) return null;
  return (
    <image
      className={s.blockFlag}
      href={url}
      x={x}
      y={y - 9.5}
      width={FLAG_W}
      height={FLAG_H}
      preserveAspectRatio="xMidYMid meet"
      pointerEvents="none"
      onError={() => {
        failed.add(url);
        setBroken(true);
      }}
    />
  );
});

/** The same flag as an HTML image, for column heads, the year list and the story's records. */
export const FlagImg = memo(function FlagImg({ run, className }: { run: FlagRun; className?: string }) {
  const url = flagUrl(run);
  const [broken, setBroken] = useState(() => failed.has(url));
  if (broken) return null;
  return (
    <img
      className={[s.flagImg, className].filter(Boolean).join(' ')}
      src={url}
      alt=""
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => {
        failed.add(url);
        setBroken(true);
      }}
    />
  );
});
