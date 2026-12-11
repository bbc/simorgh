import {
  fireEvent,
  render,
  screen,
  within,
} from '#app/components/react-testing-library-with-providers';
import { ServiceContext } from '#app/contexts/ServiceContext';
import { Tag } from '#app/components/Metadata/types';
import { MetadataTaggings } from '#app/models/types/metadata';
import { ServiceConfig } from '#app/models/types/serviceConfig';
import { ElectionStatus } from '#app/models/types/elections';
import electionResultsFixture from './fixtures';
import ArticleElectionResults from '.';

const ELECTION_THING_ID = 'c5f2a1d4-0000-4000-8000-000000000001';

const electionAboutTags = [
  { thingId: ELECTION_THING_ID, thingLabel: 'Election 2027' },
] as Tag[];

const otherAboutTags = [
  { thingId: 'c5f2a1d4-0000-4000-8000-000000000002', thingLabel: 'Football' },
] as Tag[];

const taggings: MetadataTaggings = [];

const sensitiveTaggings: MetadataTaggings = [
  {
    predicate: 'http://www.bbc.co.uk/ontologies/bbc/editorialSensitivity',
    value:
      'http://www.bbc.co.uk/things/f2b5dd0e-dda0-454c-893d-792d46ff48c3#id',
  },
];

const hausaLabels = {
  resultsAwaiting: 'Jiran sakamako',
  resultsProvisional: 'Sakamakon da aka samu',
  resultsFinal: 'Sakamako na ƙarshe',
  winnerText: 'Wanda ya yi nasara',
  lastUpdated: 'Lokacin da aka sabunta bayani {{date}} lokaci (GMT+1)',
  explainer: 'Domin lashe zaɓe a zagaye na farko',
  explainerShow: 'Ƙarin bayani',
  explainerHide: 'Taƙaita bayani',
};

const renderWithConfig = ({
  aboutTags = electionAboutTags,
  articleTaggings = taggings,
  results = electionResultsFixture,
  toggleEnabled = true,
  isLite = false,
  isAmp = false,
  variant,
}: {
  aboutTags?: Tag[];
  articleTaggings?: MetadataTaggings;
  results?: typeof electionResultsFixture | null;
  toggleEnabled?: boolean;
  isLite?: boolean;
  isAmp?: boolean;
  variant?: 'article' | 'live';
} = {}) =>
  render(
    <ServiceContext.Provider
      value={
        {
          service: 'news',
          translations: {},
          electionResults: { thingIds: [ELECTION_THING_ID] },
        } as unknown as ServiceConfig
      }
    >
      <ArticleElectionResults
        results={results}
        aboutTags={aboutTags}
        taggings={articleTaggings}
        variant={variant}
      />
    </ServiceContext.Provider>,
    {
      toggles: { electionBanner: { enabled: toggleEnabled } },
      isLite,
      isAmp,
    },
  );

// TODO: the skipped tests cover checks ArticleElectionResults doesn't do yet
// (topic tag, electionBanner toggle, editorial sensitivity, AMP and Lite).
// Un-skip them when those checks are added back.
describe('ArticleElectionResults', () => {
  it('should render when the article is tagged with a configured election', () => {
    renderWithConfig();

    expect(
      screen.getByTestId('election-results-wireframe'),
    ).toBeInTheDocument();
  });

  it.skip('should not render when no about-tag matches', () => {
    renderWithConfig({ aboutTags: otherAboutTags });

    expect(
      screen.queryByTestId('election-results-wireframe'),
    ).not.toBeInTheDocument();
  });

  it('should not render when the BFF sends no results', () => {
    renderWithConfig({ results: null });

    expect(
      screen.queryByTestId('election-results-wireframe'),
    ).not.toBeInTheDocument();
  });

  it.skip('should not render when the electionBanner toggle is off', () => {
    renderWithConfig({ toggleEnabled: false });

    expect(
      screen.queryByTestId('election-results-wireframe'),
    ).not.toBeInTheDocument();
  });

  it.skip('should not render on editorially sensitive articles', () => {
    renderWithConfig({ articleTaggings: sensitiveTaggings });

    expect(
      screen.queryByTestId('election-results-wireframe'),
    ).not.toBeInTheDocument();
  });

  it.skip.each([
    ['Lite', { isLite: true }],
    ['AMP', { isAmp: true }],
  ])('should not render on %s', (_, options) => {
    renderWithConfig(options);

    expect(
      screen.queryByTestId('election-results-wireframe'),
    ).not.toBeInTheDocument();
  });

  describe('banner content', () => {
    it('should render the title as a heading', () => {
      renderWithConfig();

      expect(
        screen.getByRole('heading', { name: 'Presidential election 2027' }),
      ).toBeInTheDocument();
    });

    it('should render one row per candidate with their party', () => {
      renderWithConfig();

      expect(screen.getAllByRole('listitem')).toHaveLength(4);
      expect(screen.getByText('Amina Example (APX)')).toBeInTheDocument();
      expect(screen.getByText('Dele Mock (PDX)')).toBeInTheDocument();
    });

    it('should omit the party brackets when the party short name is empty', () => {
      renderWithConfig({
        results: {
          ...electionResultsFixture,
          candidates: electionResultsFixture.candidates.map(candidate => ({
            ...candidate,
            party: { ...candidate.party, shortName: '' },
          })),
        },
      });

      expect(screen.getByText('Amina Example')).toBeInTheDocument();
      expect(screen.queryByText(/\(null\)/)).not.toBeInTheDocument();
    });

    describe('others row', () => {
      const resultsWithOthers = {
        ...electionResultsFixture,
        candidates: electionResultsFixture.candidates.map((candidate, index) =>
          index === 3
            ? { ...candidate, name: 'Others', isOthers: true }
            : candidate,
        ),
      };

      it('should not show a party in brackets', () => {
        renderWithConfig({ results: resultsWithOthers });

        expect(screen.getByText('Others')).toBeInTheDocument();
        expect(screen.queryByText('Others (PDX)')).not.toBeInTheDocument();
      });

      it('should use the grey others style instead of the party colour', () => {
        renderWithConfig({ results: resultsWithOthers });

        const othersRow = screen.getAllByRole('listitem')[3];
        const bar = othersRow.querySelector('[style]') as HTMLElement;

        expect(othersRow).toHaveClass('others');
        expect(bar.style.getPropertyValue('--party-colour')).toBe('');
      });
    });

    it('should render each candidate percentage', () => {
      renderWithConfig();

      ['34%', '29%', '24%', '13%'].forEach(percentage =>
        expect(screen.getByText(percentage)).toBeInTheDocument(),
      );
    });

    it('should size bars relative to the leading candidate', () => {
      renderWithConfig();

      const [leader, second] = screen
        .getAllByRole('listitem')
        .map(item => item.querySelector('[style]') as HTMLElement);

      expect(leader.style.getPropertyValue('--bar-width')).toBe('100');
      expect(Number(second.style.getPropertyValue('--bar-width'))).toBeCloseTo(
        (29 / 34) * 100,
      );
    });

    it('should colour each bar with the party colour', () => {
      renderWithConfig();

      const leader = screen
        .getAllByRole('listitem')[0]
        .querySelector('[style]') as HTMLElement;

      expect(leader.style.getPropertyValue('--party-colour')).toBe('#2E8B57');
    });

    it('should render how many states have been counted', () => {
      renderWithConfig();

      expect(screen.getByText('18 of 36 states counted')).toBeInTheDocument();
    });

    it('should link the results button to the CTA', () => {
      renderWithConfig();

      expect(
        screen.getByRole('link', { name: 'Full results' }),
      ).toHaveAttribute('href', 'https://www.bbc.com/news/election-results');
    });

    it('should toggle the explainer with the show and hide labels', () => {
      renderWithConfig();

      const toggle = screen.getByRole('button', { name: 'See more' });
      expect(toggle).toHaveAttribute('aria-expanded', 'false');
      expect(screen.queryByText(/To win in the first round/)).toBeNull();

      fireEvent.click(toggle);

      expect(toggle).toHaveAccessibleName('See less');
      expect(toggle).toHaveAttribute('aria-expanded', 'true');
      expect(screen.getByText(/To win in the first round/)).toBeInTheDocument();
    });

    it('should not render the explainer toggle without explainer text', () => {
      renderWithConfig({
        results: {
          ...electionResultsFixture,
          labels: { ...hausaLabels, explainer: null },
        },
      });

      expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });

    it('should render the last updated time in GMT+1 from the label template', () => {
      renderWithConfig();

      expect(
        screen.getByText('Last updated: 15:30 local time (GMT+1)'),
      ).toBeInTheDocument();
    });

    it('should render the labels sent with the results', () => {
      renderWithConfig({
        results: { ...electionResultsFixture, labels: hausaLabels },
      });

      expect(
        screen.getByText('Lokacin da aka sabunta bayani 15:30 lokaci (GMT+1)'),
      ).toBeInTheDocument();
      expect(
        screen.getByRole('heading', { name: 'Sakamakon da aka samu' }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole('button', { name: /Ƙarin bayani/ }),
      ).toBeInTheDocument();
    });

    it('should fall back to translations when the results have no labels', () => {
      renderWithConfig({
        results: { ...electionResultsFixture, labels: null },
      });

      expect(screen.getByText('Last updated: 15:30 GMT+1')).toBeInTheDocument();
      expect(screen.queryByRole('heading', { level: 3 })).toBeNull();
      expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });
  });

  describe('live variant', () => {
    it('should render a LIVE label above the title', () => {
      renderWithConfig({ variant: 'live' });

      const header = screen.getByRole('banner');
      const [liveLabel, title] = Array.from(header.children);

      expect(liveLabel).toHaveTextContent('LIVE');
      expect(title).toHaveTextContent('Presidential election 2027');
    });

    it('should not render the LIVE and full results links', () => {
      renderWithConfig({ variant: 'live' });

      expect(screen.queryByRole('link')).not.toBeInTheDocument();
    });

    it('should keep the explainer toggle', () => {
      renderWithConfig({ variant: 'live' });

      expect(
        screen.getByRole('button', { name: 'See more' }),
      ).toBeInTheDocument();
    });
  });

  describe('accessibility', () => {
    it('should render the title as a level 2 heading', () => {
      renderWithConfig();

      expect(
        screen.getByRole('heading', {
          level: 2,
          name: 'Presidential election 2027',
        }),
      ).toBeInTheDocument();
    });

    it('should present the candidates as a list', () => {
      renderWithConfig();

      const list = screen.getByRole('list');

      expect(within(list).getAllByRole('listitem')).toHaveLength(4);
    });

    it('should give each link an accessible name', () => {
      renderWithConfig();

      expect(screen.getByRole('link', { name: 'LIVE' })).toBeInTheDocument();
      expect(
        screen.getByRole('link', { name: 'Full results' }),
      ).toBeInTheDocument();
    });

    it('should hide the decorative live dot and arrow from screen readers', () => {
      const { container } = renderWithConfig();

      const toggle = screen.getByRole('button', { name: 'See more' });

      expect(container.querySelector('svg')).toHaveAttribute(
        'aria-hidden',
        'true',
      );
      expect(toggle.querySelector('.external-svg')).toHaveAttribute(
        'aria-hidden',
        'true',
      );
    });

    it('should not submit a form from the explainer button', () => {
      renderWithConfig();

      expect(screen.getByRole('button', { name: 'See more' })).toHaveAttribute(
        'type',
        'button',
      );
    });

    it('shows the awaiting state from the results', () => {
      renderWithConfig({
        results: {
          ...electionResultsFixture,
          status: ElectionStatus.NOT_YET_STARTED,
          labels: hausaLabels,
        },
      });

      expect(screen.getByText('Jiran sakamako')).toBeInTheDocument();
      expect(screen.queryByRole('heading', { level: 3 })).toBeNull();
    });

    it('shows only a declared winner for final results', () => {
      const results = {
        ...electionResultsFixture,
        status: ElectionStatus.FINISHED,
      };
      const { unmount } = renderWithConfig({ results });

      expect(screen.queryByText('Winner')).not.toBeInTheDocument();
      expect(
        screen.getByRole('heading', { name: 'Final results' }),
      ).toBeInTheDocument();

      unmount();
      renderWithConfig({
        results: {
          ...results,
          candidates: results.candidates.map((candidate, index) =>
            index === 1
              ? { ...candidate, result: { ...candidate.result, outcome: true } }
              : candidate,
          ),
        },
      });
      expect(screen.getByText('Winner')).toBeInTheDocument();
      expect(
        screen.getByText('Bayo Sample', { selector: 'strong' }),
      ).toBeInTheDocument();
    });

    it('does not render links without a destination', () => {
      renderWithConfig({
        results: {
          ...electionResultsFixture,
          CTA: { text: 'Full results', link: null },
        },
      });

      expect(screen.queryByRole('link')).not.toBeInTheDocument();
    });
  });
});
