/* eslint-disable jsx-a11y/aria-role */
import { use } from 'react';

import styled from '@emotion/styled';
import pathOr from 'ramda/src/pathOr';

import Timestamp from '#app/components/TimestampContainer';
import {
  formatDuration,
  formatUnixTimestamp,
} from '#app/lib/utilities/timestamp';
import EpisodeList from '#containers/EpisodeList';
import { RequestContext } from '#contexts/RequestContext';
import useClickTrackerHandler from '#hooks/useClickTrackerHandler';
import useViewTracker from '#hooks/useViewTracker';
import {
  GEL_GROUP_2_SCREEN_WIDTH_MIN,
  GEL_GROUP_3_SCREEN_WIDTH_MIN,
} from '#psammead/gel-foundations/src/breakpoints';
import {
  GEL_SPACING_DBL,
  GEL_SPACING_QUAD,
  GEL_SPACING_TRPL,
} from '#psammead/gel-foundations/src/spacings';
import SectionLabel from '#psammead/psammead-section-label/src';
import VisuallyHiddenText from '../../../../components/VisuallyHiddenText';
import { ServiceContext } from '../../../../contexts/ServiceContext';
import timestampStyles from './index.module.scss';

const Spacer = styled.aside`
  position: relative;
  margin-bottom: ${GEL_SPACING_QUAD};
`;
const StyledSectionLabel = styled(SectionLabel)`
  margin-bottom: 0;
  @media (min-width: ${GEL_GROUP_2_SCREEN_WIDTH_MIN}) {
    margin-bottom: ${GEL_SPACING_DBL};
  }
  @media (min-width: ${GEL_GROUP_3_SCREEN_WIDTH_MIN}) {
    margin-bottom: ${GEL_SPACING_TRPL};
  }
`;
const InlineDiv = styled.div`
  display: inline;
`;

// inline-block so its trailing space separates the duration and date in the
// accessible name without being rendered. The duration always starts its own
// line, so this doesn't change how it wraps.
const VisibleDuration = styled.span`
  display: inline-block;
`;

const RecentAudioEpisodes = ({
  masterBrand,
  episodes,
  brandId = '',
  pageType,
}) => {
  const { translations, service, dir, timezone, datetimeLocale } =
    use(ServiceContext);
  const eventTrackingData = {
    componentName: 'episodes-audio',
    campaignID:
      pageType === 'Podcast'
        ? 'player-episode-podcast'
        : 'player-episode-radio',
  };

  const viewTrackerRef = useViewTracker(eventTrackingData);
  const clickTrackerHandler = useClickTrackerHandler(eventTrackingData);
  const { variant } = use(RequestContext);

  if (!episodes.length) return null;

  const formattedTimestamp = ({ timestamp, format }) =>
    formatUnixTimestamp({
      timestamp,
      format,
      timezone,
      locale: datetimeLocale,
      isRelative: false,
    });

  const recentEpisodesTranslation = pathOr(
    'Recent Episodes',
    ['media', 'recentEpisodes'],
    translations,
  );
  const durationLabel = pathOr('Duration', ['media', 'duration'], translations);
  const audioLabel = pathOr('Audio', ['media', 'audio'], translations);
  const getUrl = episodeId =>
    '/'.concat(
      [
        service,
        variant,
        pageType === 'Podcast' ? 'podcasts' : '',
        pageType === 'Podcast' ? brandId : masterBrand,
        episodeId,
      ]
        .filter(Boolean)
        .join('/'),
    );

  const ulProps = { 'data-e2e': 'recent-episodes-list' };
  const liProps = { 'data-e2e': 'recent-episodes-list-item' };

  return (
    <Spacer role="complementary" aria-labelledby="recent-episodes">
      <StyledSectionLabel dir={dir} bar={false} labelId="recent-episodes">
        {recentEpisodesTranslation}
      </StyledSectionLabel>
      <EpisodeList dir={dir} ulProps={ulProps} liProps={liProps}>
        {episodes.map((episode, index) => (
          <EpisodeList.Episode key={episode.id} ref={viewTrackerRef}>
            <EpisodeList.Link
              href={getUrl(episode.id)}
              {...clickTrackerHandler}
              index={index}
            >
              {/* these must be concatenated for screen reader UX */}
              <VisuallyHiddenText>{`${audioLabel}, `}</VisuallyHiddenText>
              {/* Plain spaces ({' '}) stop visible words running together in the accessible name (WCAG 2.5.3) */}
              <EpisodeList.Title className="episode-list__title--hover episode-list__title--visited">
                {episode.brandTitle}
              </EpisodeList.Title>
              <VisuallyHiddenText>,</VisuallyHiddenText>{' '}
              <EpisodeList.Description className="episode-list__description--hover episode-list__description--visited">
                {episode.episodeTitle ||
                  `${formattedTimestamp({
                    timestamp: episode.timestamp,
                    format: 'LL',
                  })}`}
              </EpisodeList.Description>
              <VisuallyHiddenText>, </VisuallyHiddenText>
              <VisuallyHiddenText>
                {` ${durationLabel} ${formatDuration({
                  duration: episode.duration,
                  format: episode?.duration?.includes('H')
                    ? 'h,mm,ss'
                    : 'mm,ss',
                  locale: datetimeLocale,
                })} `}
              </VisuallyHiddenText>
              <EpisodeList.DateTimeDuration>
                <VisibleDuration aria-hidden="true">
                  {` ${durationLabel} ${formatDuration({
                    duration: episode.duration,
                    locale: datetimeLocale,
                  })} `}
                </VisibleDuration>
              </EpisodeList.DateTimeDuration>
              {episode.episodeTitle && (
                <InlineDiv>
                  <EpisodeList.DateTimeDuration
                    hasBorder
                    dir={dir}
                    as={Timestamp}
                    className={timestampStyles.timestamp}
                    timestamp={episode.timestamp}
                    format="LL"
                    dateTimeFormat="YYYY-MM-DD"
                    padding={false}
                    locale={datetimeLocale}
                    timezone={timezone}
                  />
                </InlineDiv>
              )}
            </EpisodeList.Link>
          </EpisodeList.Episode>
        ))}
      </EpisodeList>
    </Spacer>
  );
};

export default RecentAudioEpisodes;
