import { use, useId, useState, CSSProperties } from 'react';
import clsx from 'clsx';
import { RequestContext } from '#app/contexts/RequestContext';
import { ServiceContext } from '#app/contexts/ServiceContext';
import {
  ElectionCandidate,
  ElectionMetric,
  ElectionStatus,
  ElectionResults as ElectionResultsData,
  ElectionTranslationKey,
  ElectionTranslations,
} from '#app/models/types/elections';
import { RefreshClock, TriangleDown } from '#app/components/icons';
import VisuallyHiddenText from '#app/components/VisuallyHiddenText';
import styles from './index.module.scss';

type Props = {
  results: ElectionResultsData | null;
  variant?: 'article' | 'live' | 'topic';
  showCtas?: boolean;
  showLiveLabel?: boolean;
};

const MISSING_NUMBER = '–';

const isMissing = (value: unknown): value is null | undefined | '' =>
  value === null || value === undefined || value === '';

const showText = (value: unknown) => (isMissing(value) ? '' : String(value));

const showNumber = (value: unknown) =>
  isMissing(value) ? MISSING_NUMBER : String(value);

const showPercent = (value: unknown) =>
  isMissing(value) ? MISSING_NUMBER : `${value}%`;

// lastUpdated uses the election config's {{key}} style, other strings use {key}
const fill = (template: string, values: Record<string, unknown>) =>
  template.replace(/\{\{(\w+)\}\}|\{(\w+)\}/g, (_, doubleKey, key) =>
    showNumber(values[doubleKey ?? key]),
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

const DATE_PLACEHOLDER = /\{\{date\}\}/;
const TIME_PATTERN = /\d{1,2}:\d{2}/;
const RTL_CHARACTER = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/;
const ENDS_WITH_COLON = /[:：፦]\s*$/;

const withTime = (template: string, time: string) => {
  if (DATE_PLACEHOLDER.test(template) || TIME_PATTERN.test(template) || !time)
    return fill(template, { date: time });
  const separator = ENDS_WITH_COLON.test(template) ? ' ' : ': ';
  return `${template.trimEnd()}${separator}${time}`;
};

// the time and any Latin text after it, e.g. "15:30 (GMT+1)", is isolated as one LTR run so RTL bidi can't reorder it
const splitTimestamp = (text: string) => {
  const match = TIME_PATTERN.exec(text);
  if (!match) return null;
  const fromTime = text.slice(match.index);
  const rtlIndex = fromTime.search(RTL_CHARACTER);
  const timestamp = (
    rtlIndex === -1 ? fromTime : fromTime.slice(0, rtlIndex)
  ).trimEnd();
  const label = text.slice(0, match.index).trimEnd();
  return {
    label: label ? `${label} ` : '',
    timestamp,
    after: text.slice(match.index + timestamp.length),
  };
};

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

// rounded percentages can look equal when the votes aren't, so only raw totals count
const checkTopTwoTied = (totals: (number | null | undefined)[]) => {
  if (totals.some(isMissing)) return false;
  const [first = 0, second = 0] = totals.map(Number).sort((a, b) => b - a);
  return first > 0 && first === second;
};

const relativeLuminance = (hex: string) => {
  const [red, green, blue] = [1, 3, 5].map(start => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.03928
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};

const HEX_COLOUR = /^#[0-9a-f]{6}$/i;

// black text unless white gives more contrast on the party colour
const isDarkColour = (colour?: string | null) => {
  if (!colour || !HEX_COLOUR.test(colour)) return false;
  const luminance = relativeLuminance(colour);
  return 1.05 / (luminance + 0.05) > (luminance + 0.05) / 0.05;
};

const candidateLabel = ({ name, party, isOthers }: ElectionCandidate) => {
  const candidateName = showText(name);
  const partyName = isOthers ? '' : showText(party?.shortName);
  if (!partyName) return candidateName;
  return candidateName ? `${candidateName} (${partyName})` : partyName;
};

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

const ArticleElectionResults = ({
  results,
  variant = 'article',
  showCtas = true,
  showLiveLabel = true,
}: Props) => {
  // hooks first, before any early return
  const { translations } = use(ServiceContext);
  const { isAmp } = use(RequestContext);
  const t = mergeTranslations({
    config: results?.translations,
    service: translations?.electionResultsBanner,
  });
  const [explainerOpen, setExplainerOpen] = useState(false);
  const titleId = useId();

  if (!results) return null;

  const { status, lastUpdated, reporting, CTA, candidates, explainer } =
    results;

  const title = [results.title, t?.title].find(hasText) ?? '';

  const isLive = variant === 'live';
  const isTopic = variant === 'topic';
  const resultsLink = CTA?.link?.trim();
  const resultsLinkText =
    [CTA?.text, t?.seeFullResults].find(hasText)?.trim() ?? 'See full results';
  const liveLink = results.translations?.liveResultsLink?.trim();
  const hasResultsLink = showCtas && hasText(resultsLink);
  const hasLiveLink = showCtas && hasText(liveLink);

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
      totalVotes: vote?.totalVotes,
    };
  });

  const maxPercent = Math.max(...rows.map(row => row.percent), 1);

  const currentStatus = deriveStatus({
    status,
    hasNoResults: !reporting?.returned && rows.every(row => row.percent === 0),
    isTopTwoTied: checkTopTwoTied(
      rows
        .filter(({ candidate }) => !candidate.isOthers)
        .map(({ totalVotes }) => totalVotes),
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

  const subtitle = withTime(
    t?.lastUpdated ?? 'Last updated: {{date}} local time (GMT+1)',
    formatTime(lastUpdated),
  );
  const subtitleParts = splitTimestamp(subtitle);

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
      candidateLabel(candidate),
      isWinner && (t?.winner ?? 'Winner'),
      !isMissing(votesPercentage) &&
        `${t?.votes ?? 'Votes'}: ${showPercent(votesPercentage)}`,
      !isFinal &&
        !isMissing(spread?.achievedAreas) &&
        !isMissing(reporting?.total) &&
        `${t?.spread ?? 'Spread'}: ${fill(
          t?.spreadDescription ?? '{achieved} of {total} states',
          {
            achieved: spread?.achievedAreas,
            total: reporting?.total,
          },
        )}`,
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

  const howItWorksLabel = t?.howItWorks ?? 'How this election works';
  // AMP has no JS to toggle the explainer, so it is always shown there
  const isExplainerVisible = Boolean(explainer) && (isAmp || explainerOpen);

  const explainerToggle = explainer && !isAmp && (
    <button
      type="button"
      className={styles.howItWorks}
      aria-expanded={explainerOpen}
      onClick={() => setExplainerOpen(open => !open)}
    >
      {howItWorksLabel}
      <TriangleDown
        className={`${styles.toggleIcon} ${
          explainerOpen ? styles.toggleIconOpen : ''
        }`}
      />
    </button>
  );

  const isCounting = currentStatus === ElectionStatus.COUNTING;

  const lastUpdatedLine = !isPreResults && (
    <p className={styles.subtitle}>
      <span className={styles.subtitleItems}>
        <span>
          {subtitleParts ? (
            <>
              {subtitleParts.label}
              <bdi dir="ltr">{subtitleParts.timestamp}</bdi>
              {subtitleParts.after}
            </>
          ) : (
            subtitle
          )}
        </span>
        {isCounting && (
          <span className={styles.refresh}>
            <VisuallyHiddenText>. </VisuallyHiddenText>
            <RefreshClock className={styles.refreshIcon} />
            {t?.refreshText ?? 'Refresh the page to update'}
          </span>
        )}
      </span>
    </p>
  );

  // keeps the region named when there's no title to show
  const hiddenTitle = (
    <VisuallyHiddenText as="h2" id={titleId}>
      {title || 'Election results'}
    </VisuallyHiddenText>
  );

  // the topic and live designs start with the candidates, so the plain "Results" label is only for screen readers
  const isPlainResultsHeading =
    !isPreResults && currentStatus !== ElectionStatus.TIE_CONDITION;

  const banner = (
    <section
      aria-labelledby={titleId}
      className={`${styles.wrapper} ${isLive ? styles.wrapperLive : ''}`}
      data-testid="election-results-wireframe"
    >
      {isTopic ? (
        hiddenTitle
      ) : (
        <header
          className={`${styles.header} ${isLive ? styles.headerLive : ''}`}
        >
          {isLive && (showLiveLabel || lastUpdatedLine) && (
            <div className={styles.liveRow}>
              {showLiveLabel && (
                <p className={styles.liveLabel}>
                  <LiveIcon />
                  <strong>{t?.live ?? 'LIVE'}</strong>
                </p>
              )}
              {lastUpdatedLine}
            </div>
          )}
          {title ? (
            <h2 id={titleId} className={styles.title}>
              {title}
            </h2>
          ) : (
            hiddenTitle
          )}
          {!isLive && lastUpdatedLine}
        </header>
      )}

      {statusMessage ? (
        <p className={styles.resultsHeading}>{statusMessage}</p>
      ) : (
        <>
          {winner && (
            <div
              className={clsx(styles.winner, {
                [styles.winnerOnDark]: isDarkColour(
                  winner.candidate.party?.colour,
                ),
              })}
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
                <strong>{showText(winner.candidate.name)}</strong>
              </p>
            </div>
          )}

          {(isTopic || isLive) && isPlainResultsHeading ? (
            <VisuallyHiddenText as="h3">{resultsHeading}</VisuallyHiddenText>
          ) : (
            <h3 className={styles.resultsHeading}>{resultsHeading}</h3>
          )}

          {explainer && !isExplainerVisible && (
            <VisuallyHiddenText as="p">{explainer}</VisuallyHiddenText>
          )}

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
                  {candidateLabel(candidate)}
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
                    <span
                      className={clsx(styles.percent, {
                        [styles.percentAwaiting]: isPreResults,
                      })}
                    >
                      {showPercent(votesPercentage)}
                    </span>
                  </div>
                  {!isFinal && (
                    <span className={styles.spread}>
                      {t?.spread ?? 'Spread'}{' '}
                      {showNumber(spread?.achievedAreas)}/
                      {showNumber(reporting?.total)}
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
                        {resultsLinkText}
                      </span>
                    </a>
                  )}
                  {explainerToggle}
                </div>
              )}

          {isAmp && isExplainerVisible && (
            <h3 className={styles.explainerHeading}>{howItWorksLabel}</h3>
          )}
          {isExplainerVisible && (
            <p className={styles.explainerDetail}>{explainer}</p>
          )}
        </>
      )}
      {isTopic && lastUpdatedLine}
    </section>
  );

  return isLive ? <div className={styles.fullWidth}>{banner}</div> : banner;
};

export default ArticleElectionResults;
