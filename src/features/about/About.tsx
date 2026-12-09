import { useEffect, useRef, type ReactNode } from 'react';
import { dataVersion, projectStats as stats } from 'virtual:story-packs';
import { useI18n } from '@/i18n/useI18n';
import { createI18n, type MessageKey } from '@/i18n/i18n';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { RESEARCH_LOG } from './log';
import s from './about.module.scss';

export const REPO_URL = 'https://github.com/DKirbi/world-historian';


type SourceId = 'cliopatria' | 'naturalEarth' | 'wikidata' | 'wikipedia' | 'commons' | 'periodo';

/** The sources the data build reads, in the order the chart is built from them. */
const SOURCES: Array<{ id: SourceId; url: string; licence: string | MessageKey; licenceUrl?: string }> = [
  {
    id: 'cliopatria',
    url: 'https://github.com/Seshat-Global-History-Databank/cliopatria',
    licence: 'CC BY 4.0',
    licenceUrl: 'https://creativecommons.org/licenses/by/4.0/',
  },
  { id: 'naturalEarth', url: 'https://www.naturalearthdata.com/', licence: 'about.licence.publicDomain' },
  {
    id: 'wikidata',
    url: 'https://www.wikidata.org/',
    licence: 'CC0',
    licenceUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
  },
  {
    id: 'wikipedia',
    url: 'https://www.wikipedia.org/',
    licence: 'CC BY-SA 4.0',
    licenceUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
  },
  { id: 'commons', url: 'https://commons.wikimedia.org/', licence: 'about.licence.free' },
  { id: 'periodo', url: 'https://perio.do/', licence: 'CC0', licenceUrl: 'https://creativecommons.org/publicdomain/zero/1.0/' },
];

const external = (href: string, children: ReactNode, className?: string) => (
  <a href={href} target="_blank" rel="noreferrer" className={className}>
    {children}
  </a>
);

interface Props {
  /** Id for the headline, so a dialog can be named by it. */
  headingId: string;
  /** Opens "Sources and licence" for the current region. */
  onSources: () => void;
}

/**
 * The project's own page, set like the stories: a newspaper feature with a kicker, a slab headline and a
 * standfirst, then the figures, the sources the data build reads, how the Slovenian version was made, the
 * research log and the chart's limits. Figures are counted from the data at build time, so they follow every
 * data release; the log is history and is written out in the catalogues.
 */
export function About({ headingId, onSources }: Props) {
  const i18n = useI18n();
  const { t, fmt } = i18n;
  const headline = useRef<HTMLHeadingElement>(null);

  // Screen readers start at the headline (in a drawer; a dialog moves focus to it itself, see Modal).
  useEffect(() => {
    headline.current?.focus({ preventScroll: true });
  }, []);

  const b = (chunks: ReactNode[]) => <strong>{chunks}</strong>;
  // Slovenian examples: marked for screen readers and hyphenation, set in italics as cited words are.
  const x = (chunks: ReactNode[]) => (
    <i lang="sl" className={s.example}>
      {chunks}
    </i>
  );
  const year = (iso: string) => iso.slice(0, 4);

  const figures: Array<{ id: string; label: string; value: string; note: string }> = [
    {
      id: 'columns',
      label: t('about.figures.columns'),
      value: fmt.number(stats.columns),
      note: t('about.figures.columnsNote', { regions: stats.regions }),
    },
    {
      id: 'records',
      label: t('about.figures.records'),
      value: fmt.number(stats.records),
      note: t('about.figures.recordsNote', { added: stats.added, cultures: stats.cultures }),
    },
    { id: 'events', label: t('about.figures.events'), value: fmt.number(stats.events), note: t('about.figures.eventsNote') },
    { id: 'eras', label: t('about.figures.eras'), value: fmt.number(stats.citedEras), note: t('about.figures.erasNote') },
    {
      id: 'stories',
      label: t('about.figures.stories'),
      value: fmt.number(stats.stories),
      note: t('about.figures.storiesNote', { words: stats.storyWords }),
    },
    {
      id: 'translations',
      label: t('about.figures.translations'),
      value: fmt.number(stats.translations),
      note: t('about.figures.translationsNote', { words: stats.translationWords }),
    },
  ];

  return (
    <article className={s.about}>
      <header className={s.head}>
        <p className={s.kicker}>{t('about.kicker')}</p>
        <h2 id={headingId} ref={headline} tabIndex={-1} className={s.headline} data-autofocus="">
          {t('about.headline')}
        </h2>
        <p className={s.dek}>
          <span className={s.dateline}>{t('about.dateline', { range: fmt.range(stats.from, stats.to) })}</span>{' '}
          {t('about.dek')}
        </p>
      </header>

      <section className={s.section} aria-labelledby={`${headingId}-figures`}>
        <h3 id={`${headingId}-figures`} className={s.sectionHead}>
          {t('about.figures.title')}
        </h3>
        <dl className={s.figures}>
          {figures.map((f) => (
            <div key={f.id} className={s.figure}>
              <dt>{f.label}</dt>
              <dd>
                <span className={s.figureValue}>{f.value}</span>
                <span className={s.figureNote}>{f.note}</span>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className={s.section} aria-labelledby={`${headingId}-sources`}>
        <h3 id={`${headingId}-sources`} className={s.sectionHead}>
          {t('about.sources.title')}
        </h3>
        <p className={s.lead}>{t('about.sources.intro')}</p>
        <ul className={s.sources}>
          {SOURCES.map((src) => (
            <li key={src.id} className={s.source}>
              <p className={s.sourceName}>
                {external(
                  src.url,
                  <>
                    {t(`about.sources.${src.id}.name`)}
                    <Icon name="external" size={14} />
                  </>,
                )}
              </p>
              <p className={s.sourceMeta}>
                <span>{t(`about.sources.${src.id}.access`)}</span>
                <span className={s.licence}>
                  {src.licenceUrl
                    ? external(src.licenceUrl, src.licence)
                    : src.licence.startsWith('about.')
                      ? t(src.licence as MessageKey)
                      : src.licence}
                </span>
              </p>
              <p className={s.sourceWhat}>
                {t(`about.sources.${src.id}.what`, {
                  from: fmt.year(stats.from),
                  to: fmt.year(stats.to),
                  added: stats.added,
                })}
              </p>
            </li>
          ))}
        </ul>
        <p className={s.aside}>{i18n.rich('about.sources.live', { b })}</p>
        <p className={s.aside}>{i18n.rich('about.sources.monthly', { b })}</p>
        <Button variant="default" icon="list" className={s.panelLink} onClick={onSources}>
          {t('about.sources.panel')}
        </Button>
      </section>

      <section className={s.section} aria-labelledby={`${headingId}-sl`}>
        <h3 id={`${headingId}-sl`} className={s.sectionHead}>
          {t('about.sl.title')}
        </h3>
        <p className={s.lead}>{t('about.sl.intro')}</p>
        <ol className={s.layers}>
          <li>{i18n.rich('about.sl.layer.1', { b, x })}</li>
          <li>{i18n.rich('about.sl.layer.2', { b, x })}</li>
          <li>{i18n.rich('about.sl.layer.3', { b, n: stats.translations, words: stats.translationWords })}</li>
        </ol>
        <p>{i18n.rich('about.sl.style', { x })}</p>
        <p>{t('about.sl.checks')}</p>
        <div className={s.mark} role="note">
          <p>{t('about.sl.mark')}</p>
          {/* The mark as it appears in a Slovenian story (translations exist only there), glossed for others. */}
          <p className={s.markRow}>
            <span className={s.aiTag} lang="sl">
              <Icon name="sparkle" size={14} />
              {createI18n('sl').t('story.ai.tag')}
            </span>
            {i18n.locale !== 'sl' && <span className={s.gloss}>{i18n.quote(t('story.ai.tag'))}</span>}
          </p>
          <p>{t('about.sl.review')}</p>
        </div>
      </section>

      <section className={s.section} aria-labelledby={`${headingId}-log`}>
        <h3 id={`${headingId}-log`} className={s.sectionHead}>
          {t('about.log.title')}
        </h3>
        <p className={s.lead}>{t('about.log.intro')}</p>
        <ol className={s.log}>
          {RESEARCH_LOG.map((iso, i) => (
            <li key={iso} className={s.entry}>
              <time dateTime={iso} className={s.when}>
                {fmt.date(iso)}
                {(i === 0 || year(RESEARCH_LOG[i - 1]) !== year(iso)) && <span className={s.year}> {year(iso)}</span>}
              </time>
              <p>{t(`about.log.${iso}`)}</p>
            </li>
          ))}
        </ol>
        <p className={s.note}>{t('about.log.outro')}</p>
      </section>

      <section className={s.section} aria-labelledby={`${headingId}-limits`}>
        <h3 id={`${headingId}-limits`} className={s.sectionHead}>
          {t('about.limits.title')}
        </h3>
        <ul className={s.limits}>
          <li>{t('about.limits.1')}</li>
          <li>{t('about.limits.2')}</li>
          <li>{t('about.limits.3')}</li>
          <li>{i18n.rich('about.limits.4', { a: (chunks: ReactNode[]) => external(`${REPO_URL}/issues`, chunks) })}</li>
        </ul>
      </section>

      <footer className={s.colophon}>
        <p>{t('about.colophon.made')}</p>
        <p>{t('about.colophon.idea')}</p>
        <p>
          {t('about.colophon.release', {
            version: dataVersion.version,
            date: fmt.date(dataVersion.date, { year: true }),
          })}
        </p>
        <p>
          {external(
            REPO_URL,
            <>
              {t('about.colophon.code')}
              <Icon name="external" size={14} />
            </>,
            s.codeLink,
          )}
        </p>
      </footer>
    </article>
  );
}
