import { use, useState, CSSProperties } from 'react';
import { ServiceContext } from '#app/contexts/ServiceContext';
import {
  ElectionCandidate,
  ElectionMetric,
  ElectionStatus,
  ElectionResults as ElectionResultsData,
} from '#app/models/types/elections';
import styles from './index.module.scss';

type Props = {
  results: ElectionResultsData | null;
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

const candidateLabel = ({ name, party }: ElectionCandidate) =>
  party?.shortName ? `${name} (${party.shortName})` : name;

const ArticleElectionResults = ({ results }: Props) => {
  // hooks first, before any early return
  const { translations } = use(ServiceContext);
  const t = translations?.electionResultsBanner;
  const [explainerOpen, setExplainerOpen] = useState(false);

  if (!results) return null;

  const { title, status, lastUpdated, reporting, CTA, candidates } = results;

  const isPreResults = status === ElectionStatus.NOT_YET_STARTED;
  const isFinal = status === ElectionStatus.FINISHED;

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
      percent: Number(vote?.votesPercentage) || 0,
    };
  });

  const maxPercent = Math.max(...rows.map(row => row.percent), 1);

  const winner = isFinal
    ? rows.find(({ candidate }) => Boolean(candidate.result?.outcome))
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
            {
              '--party-colour': winner.candidate.party?.colour,
            } as CSSProperties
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
        {rows.map(({ candidate, spread, votesPercentage, percent }) => (
          <li key={candidate.id} className={styles.candidate}>
            <span className={styles.name}>
              {show(candidateLabel(candidate))}
            </span>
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
              <span className={percentClass}>{show(votesPercentage)}%</span>
              {!isFinal && (
                <span className={styles.spread}>
                  {t?.spread ?? 'Spread'}{' '}
                  {show(spread?.achievedAreas ?? reporting?.returned)}/
                  {show(reporting?.total)}
                </span>
              )}
            </div>
          </li>
        ))}
      </ul>

      <p className={styles.statesCounted}>
        {fill(t?.statesCounted ?? '{returned} of {total} states counted', {
          returned: reporting?.returned,
          total: reporting?.total,
        })}
      </p>

      <div className={styles.actions}>
        {/* TODO: separate "link to live page" field once the BFF sends one */}
        <a
          className={`${styles.button} ${styles.live}`}
          href={CTA?.link ?? undefined}
        >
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
          <strong>{t?.live ?? 'LIVE'}</strong>
        </a>
        <a className={styles.button} href={CTA?.link ?? undefined}>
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
