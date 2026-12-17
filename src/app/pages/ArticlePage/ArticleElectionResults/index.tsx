import { use, useState, CSSProperties } from 'react';
import { ServiceContext } from '#app/contexts/ServiceContext';
import {
  ElectionCandidate,
  ElectionMetric,
  ElectionStatus,
  ElectionResults as ElectionResultsData,
  ElectionTranslationKey,
  ElectionTranslations,
} from '#app/models/types/elections';
import { TriangleDown } from '#app/components/icons';
import VisuallyHiddenText from '#app/components/VisuallyHiddenText';
import styles from './index.module.scss';

type Props = {
  results: ElectionResultsData | null;
  variant?: 'article' | 'live';
};

const show = (value: unknown) =>
  value === null || value === undefined || value === ''
    ? 'null'
    : String(value);

// lastUpdated uses the election config's {{key}} style, other strings use {key}
const fill = (template: string, values: Record<string, unknown>) =>
  template.replace(/\{\{(\w+)\}\}|\{(\w+)\}/g, (_, doubleKey, key) =>
    show(values[doubleKey ?? key]),
  );

// BFF has sent both seconds and milliseconds, so accept either
const toMs = (value: number) => (value > 1e11 ? value : value * 1000);

// lastUpdated translations state GMT+1; a fixed zone also keeps server and client in sync
const RESULTS_TIME_ZONE = 'Africa/Lagos';

const formatTime = (epoch?: number | null) =>
  epoch
    ? new Date(toMs(epoch)).toLocaleTimeString('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: RESULTS_TIME_ZONE,
      })
    : '';

const statusMessages = {
  [ElectionStatus.DATA_DISPUTED]: {
    key: 'dataDisputed',
    fallback: 'Disputed results',
  },
  [ElectionStatus.DATA_NOT_AVAILABLE]: {
    key: 'dataNotAvailable',
    fallback: 'The data is currently unavailable',
  },
} as const;

type MessageStatus = keyof typeof statusMessages;

const isMessageStatus = (status: ElectionStatus): status is MessageStatus =>
  status in statusMessages;

// The BFF only sends FINISHED or null so far, so infer the others from the counts
const statusesBeforeTie = [
  ElectionStatus.DATA_DISPUTED,
  ElectionStatus.DATA_NOT_AVAILABLE,
  ElectionStatus.TIE_CONDITION,
  ElectionStatus.NOT_YET_STARTED,
];

const deriveStatus = ({
  status,
  hasNoResults,
  isTopTwoTied,
}: {
  status: ElectionStatus | null;
  hasNoResults: boolean;
  isTopTwoTied: boolean;
}) => {
  if (status && statusesBeforeTie.includes(status)) return status;
  if (isTopTwoTied) return ElectionStatus.TIE_CONDITION;
  if (status === ElectionStatus.FINISHED) return status;
  return hasNoResults
    ? ElectionStatus.NOT_YET_STARTED
    : ElectionStatus.COUNTING;
};

const checkTopTwoTied = (votes: number[]) => {
  const [first = 0, second = 0] = [...votes].sort((a, b) => b - a);
  return first > 0 && first === second;
};

const candidateLabel = ({ name, party, isOthers }: ElectionCandidate) =>
  !isOthers && party?.shortName ? `${name} (${party.shortName})` : name;

const LiveIcon = () => (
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
    <circle className={styles.liveDot} cx="16" cy="16" r="8.5" />
  </svg>
);

const hasText = (value?: string | null): value is string =>
  typeof value === 'string' && value.trim() !== '';

const mergeTranslations = ({
  config,
  service,
}: {
  config?: ElectionTranslations | null;
  service?: Partial<Record<ElectionTranslationKey, string>>;
}): Partial<Record<ElectionTranslationKey, string>> => ({
  ...service,
  ...Object.fromEntries(
    Object.entries(config ?? {}).filter(([, value]) => hasText(value)),
  ),
});

const ArticleElectionResults = ({ results, variant = 'article' }: Props) => {
  // hooks first, before any early return
  const { translations } = use(ServiceContext);
  const t = mergeTranslations({
    config: results?.translations,
    service: translations?.electionResultsBanner,
  });
  const [explainerOpen, setExplainerOpen] = useState(false);

  if (!results) return null;

  const { title, status, lastUpdated, reporting, CTA, candidates, explainer } =
    results;

  const isLive = variant === 'live';
  const resultsLink = CTA?.link?.trim();
  const liveLink = results.translations?.liveResultsLink?.trim();
  const hasResultsLink = hasText(resultsLink);
  const hasLiveLink = hasText(liveLink);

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
      votes: Number(vote?.totalVotes ?? vote?.votesPercentage) || 0,
    };
  });

  const maxPercent = Math.max(...rows.map(row => row.percent), 1);

  const currentStatus = deriveStatus({
    status,
    hasNoResults: !reporting?.returned && rows.every(row => row.percent === 0),
    isTopTwoTied: checkTopTwoTied(
      rows
        .filter(({ candidate }) => !candidate.isOthers)
        .map(({ votes }) => votes),
    ),
  });
  const isPreResults = currentStatus === ElectionStatus.NOT_YET_STARTED;
  const isFinal = currentStatus === ElectionStatus.FINISHED;
  const statusMessage = isMessageStatus(currentStatus)
    ? (t?.[statusMessages[currentStatus].key] ??
      statusMessages[currentStatus].fallback)
    : null;

  const winner = isFinal
    ? rows.find(({ candidate }) => Boolean(candidate.result?.outcome))
    : undefined;

  const percentClass = `${styles.percent} ${
    isPreResults ? styles.percentAwaiting : ''
  }`;

  const subtitle = fill(
    t?.lastUpdated ?? 'Last updated: {{date}} local time (GMT+1)',
    { date: formatTime(lastUpdated) },
  );

  const describeCandidate = ({
    candidate,
    spread,
    votesPercentage,
    isWinner,
  }: {
    candidate: ElectionCandidate;
    spread?: (typeof rows)[number]['spread'];
    votesPercentage?: number | null;
    isWinner: boolean;
  }) =>
    [
      show(candidateLabel(candidate)),
      isWinner && (t?.winner ?? 'Winner'),
      `${t?.votes ?? 'Votes'}: ${show(votesPercentage)}%`,
      !isFinal &&
        `${t?.spread ?? 'Spread'}: ${show(
          spread?.achievedAreas ?? reporting?.returned,
        )}/${show(reporting?.total)}`,
    ]
      .filter(Boolean)
      .join(', ');

  const getResultsHeading = () => {
    if (isPreResults) return t?.resultsAwaiting ?? 'Awaiting results';
    if (currentStatus === ElectionStatus.TIE_CONDITION) {
      return t?.tieCondition ?? 'No clear winner';
    }
    return t?.results ?? 'Results';
  };
  const resultsHeading = getResultsHeading();

  const explainerToggle = explainer && (
    <button
      type="button"
      className={styles.howItWorks}
      aria-expanded={explainerOpen}
      onClick={() => setExplainerOpen(open => !open)}
    >
      {t?.howItWorks ?? 'How this election works'}
      <TriangleDown
        className={`${styles.toggleIcon} ${
          explainerOpen ? styles.toggleIconOpen : ''
        }`}
      />
    </button>
  );

  const banner = (
    <section
      className={`${styles.wrapper} ${isLive ? styles.wrapperLive : ''}`}
      data-testid="election-results-wireframe"
    >
      <header className={styles.header}>
        {isLive && (
          <p className={styles.liveLabel}>
            <LiveIcon />
            <strong>{t?.live ?? 'LIVE'}</strong>
          </p>
        )}
        <h2 className={styles.title}>{show(title)}</h2>
        {!isPreResults && <p className={styles.subtitle}>{subtitle}</p>}
      </header>

      {statusMessage ? (
        <p className={styles.resultsHeading}>{statusMessage}</p>
      ) : (
        <>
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
              <p className={styles.winnerText}>
                <span className={styles.winnerLabel}>
                  {t?.winner ?? 'Winner'}
                </span>{' '}
                <strong>{show(winner.candidate.name)}</strong>
              </p>
            </div>
          )}

          <h3 className={styles.resultsHeading}>{resultsHeading}</h3>

          <ul className={styles.candidates}>
            {rows.map(({ candidate, spread, votesPercentage, percent }) => (
              <li
                key={candidate.id}
                className={`${styles.candidate} ${
                  candidate.isOthers ? styles.others : ''
                }`}
              >
                <VisuallyHiddenText>
                  {describeCandidate({
                    candidate,
                    spread,
                    votesPercentage,
                    isWinner: winner?.candidate.id === candidate.id,
                  })}
                </VisuallyHiddenText>
                <span className={styles.name} aria-hidden="true">
                  {show(candidateLabel(candidate))}
                </span>
                <div
                  aria-hidden="true"
                  className={styles.barRow}
                  style={
                    {
                      '--party-colour': candidate.isOthers
                        ? undefined
                        : candidate.party?.colour,
                      '--bar-width': (percent / maxPercent) * 100,
                    } as CSSProperties
                  }
                >
                  <div className={styles.result}>
                    {!isPreResults && <div className={styles.bar} />}
                    <span className={percentClass}>
                      {show(votesPercentage)}%
                    </span>
                  </div>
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

          {isLive
            ? explainerToggle && (
                <div className={`${styles.actions} ${styles.actionsLive}`}>
                  {explainerToggle}
                </div>
              )
            : (hasLiveLink || hasResultsLink || Boolean(explainerToggle)) && (
                <div className={styles.actions}>
                  {hasLiveLink && (
                    <a
                      className={`${styles.button} ${styles.live}`}
                      href={liveLink}
                    >
                      <LiveIcon />
                      <strong className={styles.buttonLabel}>
                        {t?.liveResults ?? t?.live ?? 'LIVE results'}
                      </strong>
                    </a>
                  )}
                  {hasResultsLink && (
                    <a className={styles.button} href={resultsLink}>
                      <span className={styles.buttonLabel}>
                        {CTA?.text || t?.seeFullResults}
                      </span>
                    </a>
                  )}
                  {explainerToggle}
                </div>
              )}

          {explainer && explainerOpen && (
            <p className={styles.explainerDetail}>{explainer}</p>
          )}
        </>
      )}
    </section>
  );

  return isLive ? <div className={styles.fullWidth}>{banner}</div> : banner;
};

export default ArticleElectionResults;
