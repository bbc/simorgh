import { use, useState, CSSProperties } from 'react';
import { ServiceContext } from '#app/contexts/ServiceContext';
import { Tag } from '#app/components/Metadata/types';
import { MetadataTaggings } from '#app/models/types/metadata';
import {
  ElectionMetric,
  ElectionStatus,
  ElectionResults as ElectionResultsData,
} from '#app/models/types/elections';
import styles from './index.module.scss';

type Props = {
  results: ElectionResultsData;
  aboutTags?: Tag[];
  taggings?: MetadataTaggings;
};

const show = (value: unknown) =>
  value === null || value === undefined || value === ''
    ? 'null'
    : String(value);

const fill = (template: string, values: Record<string, unknown>) =>
  template.replace(/\{(\w+)\}/g, (_, key) => show(values[key]));

// BFF has sent both seconds and milliseconds, so accept either
const toMs = (value: number) => (value > 1e11 ? value : value * 1000);

const formatTime = (epoch?: number | null) =>
  epoch
    ? new Date(toMs(epoch)).toLocaleTimeString('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
        timeZoneName: 'short',
      })
    : '';

const ArticleElectionResults = ({ results, aboutTags, taggings }: Props) => {
  // hooks first, before any early return
  const { translations } = use(ServiceContext);
  const t = translations?.electionResultsBanner;
  const [explainerOpen, setExplainerOpen] = useState(false);

  if (!results) return null;

  // TEMP: local testing only. Revert before committing.
  const hasMatchingTag = Boolean(aboutTags?.length);
  const isEditoriallySensitive = Boolean(taggings?.length && false);
  void hasMatchingTag;
  if (isEditoriallySensitive) return null;

  const { title, status: statusFromData, lastUpdated, reporting, CTA, candidates } =
    results;

  const returned = reporting?.returned;
  const total = reporting?.total;

  const rows = (candidates ?? []).map(candidate => {
    const vote = candidate.result?.conditions?.find(
      condition => condition?.id === ElectionMetric.VOTE,
    );
    const spread = candidate.result?.conditions?.find(
      condition => condition?.id === ElectionMetric.GEOGRAPHIC_SPREAD,
    );
    return {
      candidate,
      spread,
      votesPercentage: vote?.votesPercentage,
      isWinner: Boolean(candidate.result?.outcome),
    };
  });

  // TODO: the BFF sends status: null. It should map to data.json's isFinal to
  // status. Until then, derive it from what we have.
  const derivedStatus = rows.some(row => row.isWinner)
    ? ElectionStatus.FINISHED
    : returned === 0
      ? ElectionStatus.NOT_YET_STARTED
      : ElectionStatus.COUNTING;

  // TEMP: local testing only. Use null for real data.
  const FORCE_STATUS = null as ElectionStatus | null;
  const status = (FORCE_STATUS ??
    statusFromData ??
    derivedStatus) as ElectionStatus | null;

  const isPreResults = status === ElectionStatus.NOT_YET_STARTED;
  const isFinal = status === ElectionStatus.FINISHED;

  const items = rows.map((row, index) => {
    const percent = isPreResults ? 0 : Number(row.votesPercentage) || 0;
    return {
      ...row,
      percent,
      // schema map shows the label as shortName; fall back to the full name
      label: row.candidate.shortName || row.candidate.name,
      // TEMP: the design has no "Spread" on the last row (the Others candidate).
      // Replace with a flag from the BFF.
      showSpread: index < rows.length - 1,
    };
  });

  const maxPercent = Math.max(...items.map(item => item.percent), 1);

  // TEMP: falls back to the first candidate so the banner can be tested.
  // Remove `?? items[0]` before committing.
  const winner = isFinal
    ? (items.find(item => item.isWinner) ?? items[0])
    : undefined;

  const percentClass = `${styles.percent} ${
    isPreResults ? styles.percentAwaiting : ''
  }`;

  const subtitle = isPreResults
    ? 'Results awaiting' // TODO: translation key
    : `${t?.lastUpdated ?? 'Last updated:'} ${show(formatTime(lastUpdated))}`;

  return (
    <section
      className={styles.wrapper}
      data-testid="election-results-wireframe"
    >
      <header className={styles.header}>
        <h2 className={styles.title}>{show(title)}</h2>
        <p className={styles.subtitle}>{subtitle}</p>
      </header>

      {winner && (
        <div
          className={styles.winner}
          style={
            { '--party-colour': winner.candidate.party?.colour } as CSSProperties
          }
        >
          <div
            className={styles.winnerImage}
            style={{ backgroundImage: `url(${winner.candidate.image})` }}
          />
          {/* TODO: translation key for "wins majority" */}
          <strong className={styles.winnerText}>
            {show(winner.candidate.name)} wins majority
          </strong>
        </div>
      )}

      {/* TODO: use stage.label when the BFF sends it */}
      {isFinal && <h3 className={styles.resultsHeading}>Results</h3>}

      <ul className={styles.candidates}>
        {items.map(
          ({ candidate, spread, votesPercentage, percent, label, showSpread }) => (
            <li key={candidate.id} className={styles.candidate}>
              <span className={styles.name}>{show(label)}</span>
              <div
                className={styles.barRow}
                style={
                  {
                    '--party-colour': candidate.party?.colour,
                    '--bar-width': (percent / maxPercent) * 100,
                  } as CSSProperties
                }
              >
                {!isPreResults && <div className={styles.bar} />}
                <span className={percentClass}>
                  {isPreResults ? 0 : Math.round(Number(votesPercentage))}%
                </span>
                {showSpread && (
                  <span className={styles.spread}>
                    {t?.spread ?? 'Spread'}{' '}
                    {/* TEMP: achievedAreas is null in the BFF */}
                    {show(isPreResults ? 0 : (spread?.achievedAreas ?? returned))}/
                    {show(total)}
                  </span>
                )}
              </div>
            </li>
          ),
        )}
      </ul>

      <p className={styles.statesCounted}>
        {fill(t?.statesCounted ?? '{returned} of {total} states counted', {
          returned,
          total,
        })}
      </p>

      <div className={styles.actions}>
        <a className={`${styles.button} ${styles.live}`} href={CTA?.link || undefined}>
          <svg
            className={styles.liveIcon}
            fill="currentColor"
            focusable="false"
            aria-hidden="true"
            viewBox="0 0 32 32"
            width="16"
            height="16"
          >
            <path d="M16 4c6.6 0 12 5.4 12 12s-5.4 12-12 12S4 22.6 4 16 9.4 4 16 4zm0-4C7.2 0 0 7.2 0 16s7.2 16 16 16 16-7.2 16-16S24.8 0 16 0z" />
            <circle cx="16" cy="16" r="8.5" />
          </svg>
          <strong>{t?.live ?? 'LIVE'}</strong>&nbsp;
        </a>
        <a className={styles.button} href={CTA?.link || undefined}>
          {CTA?.text || 'Full results'}
        </a>
        <button
          type="button"
          className={styles.howItWorks}
          aria-expanded={explainerOpen}
          onClick={() => setExplainerOpen(open => !open)}
        >
          {t?.howItWorks ?? 'How this election works'}{' '}
          <span aria-hidden="true">{explainerOpen ? '▴' : '▾'}</span>
        </button>
      </div>

      {explainerOpen && (
        // TODO: explainerDetail needs to come from translations or the BFF
        <p className={styles.explainerDetail}>{show(t?.explainerDetail)}</p>
      )}
    </section>
  );
};

export default ArticleElectionResults;