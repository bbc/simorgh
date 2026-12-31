import '#lib/locales/moment/ha';
import {
  fireEvent,
  render,
  screen,
  within,
} from '#app/components/react-testing-library-with-providers';
import { ServiceContext } from '#app/contexts/ServiceContext';
import { ServiceConfig } from '#app/models/types/serviceConfig';
import { ElectionStatus } from '#app/models/types/elections';
import electionResultsFixture from './fixtures';
import ArticleElectionResults from '.';

const ELECTION_THING_ID = 'c5f2a1d4-0000-4000-8000-000000000001';

const hausaTranslations = {
  electionResultsBanner: {
    live: 'Kai tsaye',
    liveUpdates: 'sabbin bayanai',
    howItWorks: 'Yadda wannan zaɓen ke aiki',
    lastUpdated: 'Lokacin da aka sabunta bayani {{date}} lokaci (GMT+1)',
    resultsAwaiting: 'Jiran sakamako',
    results: 'Results',
    winner: 'Wanda ya yi nasara',
    dataDisputed: 'Disputed results',
    dataNotAvailable: 'The data is currently unavailable',
    tieCondition: 'No clear winner',
  },
};

// the time sits in its own <bdi>, so match the whole last updated text
const lastUpdatedText =
  (text: string) => (_: string, element: Element | null) =>
    element?.tagName === 'SPAN' &&
    element.parentElement?.parentElement?.tagName === 'P' &&
    element.textContent === text;

const renderWithConfig = ({
  results = electionResultsFixture,
  toggleEnabled = true,
  isLite = false,
  isAmp = false,
  variant,
  showLiveLabel,
  translations = {},
  datetimeLocale = 'en-gb',
}: {
  results?: typeof electionResultsFixture | null;
  toggleEnabled?: boolean;
  isLite?: boolean;
  isAmp?: boolean;
  variant?: 'article' | 'live' | 'topic';
  showLiveLabel?: boolean;
  translations?: object;
  datetimeLocale?: string;
} = {}) =>
  render(
    <ServiceContext.Provider
      value={
        {
          service: 'hausa',
          datetimeLocale,
          timezone: 'GMT',
          translations,
          electionResults: { thingIds: [ELECTION_THING_ID] },
        } as unknown as ServiceConfig
      }
    >
      <ArticleElectionResults
        results={results}
        variant={variant}
        showLiveLabel={showLiveLabel}
      />
    </ServiceContext.Provider>,
    {
      toggles: { electionBanner: { enabled: toggleEnabled } },
      isLite,
      isAmp,
    },
  );

// TODO: the skipped tests cover checks ArticleElectionResults doesn't do yet
// (electionBanner toggle, AMP and Lite). The page wrappers gate on these.
describe('ArticleElectionResults', () => {
  it('should render when the article is tagged with a configured election', () => {
    renderWithConfig();

    expect(
      screen.getByTestId('election-results-wireframe'),
    ).toBeInTheDocument();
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
    describe('CTA links', () => {
      it.each([
        ['missing', undefined],
        ['null', null],
        ['empty', ''],
        ['blank', '   '],
      ])('hides only the results link when CTA.link is %s', (_, link) => {
        renderWithConfig({
          results: {
            ...electionResultsFixture,
            CTA: { text: 'See full results', link: link as string | null },
          },
        });

        expect(screen.getAllByRole('link')).toHaveLength(1);
        expect(
          screen.getByRole('link', { name: 'LIVE results' }),
        ).toHaveAttribute(
          'href',
          'https://www.bbc.com/news/live/election-results',
        );
      });

      it.each([
        ['missing', undefined],
        ['null', null],
        ['empty', ''],
        ['blank', '   '],
      ])(
        'hides only the LIVE link when liveResultsLink is %s',
        (_, liveResultsLink) => {
          renderWithConfig({
            results: {
              ...electionResultsFixture,
              translations: { liveResultsLink },
            },
          });

          expect(screen.getAllByRole('link')).toHaveLength(1);
          expect(
            screen.getByRole('link', { name: 'Full results' }),
          ).toHaveAttribute(
            'href',
            'https://www.bbc.com/news/election-results',
          );
        },
      );

      it('labels the LIVE link from config, then the live translation', () => {
        const { unmount } = renderWithConfig({
          translations: hausaTranslations,
          results: {
            ...electionResultsFixture,
            translations: {
              ...electionResultsFixture.translations,
              liveResults: 'Sakamako kai tsaye',
            },
          },
        });

        expect(
          screen.getByRole('link', { name: 'Sakamako kai tsaye' }),
        ).toBeInTheDocument();

        unmount();
        renderWithConfig({ translations: hausaTranslations });

        expect(
          screen.getByRole('link', { name: 'Kai tsaye' }),
        ).toBeInTheDocument();
      });

      it('leaves no empty actions row when there are no links or explainer', () => {
        const { container } = renderWithConfig({
          results: {
            ...electionResultsFixture,
            explainer: null,
            translations: null,
            CTA: { text: 'See full results', link: '' },
          },
        });

        expect(screen.queryByRole('link')).not.toBeInTheDocument();
        expect(screen.queryByRole('button')).not.toBeInTheDocument();
        expect(
          container.querySelector('section')?.lastElementChild,
        ).toHaveTextContent(/of 36 counted/);
      });

      it('hides the links but keeps the explainer when showCtas is false', () => {
        render(
          <ArticleElectionResults
            results={electionResultsFixture}
            showCtas={false}
          />,
        );

        expect(screen.queryByRole('link')).not.toBeInTheDocument();
        expect(
          screen.getByRole('button', { name: 'How this election works' }),
        ).toBeInTheDocument();
      });

      it('shows both links when a link is provided', () => {
        renderWithConfig();

        expect(screen.getAllByRole('link')).toHaveLength(2);
      });
    });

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

    describe('missing BFF values', () => {
      const [firstCandidate, ...otherCandidates] =
        electionResultsFixture.candidates;

      const resultsWithNulls = {
        ...electionResultsFixture,
        title: null,
        candidates: [
          {
            ...firstCandidate,
            name: null,
            result: {
              ...firstCandidate.result,
              conditions: firstCandidate.result.conditions.map(condition => ({
                ...condition,
                votesPercentage: null,
              })),
            },
          },
          ...otherCandidates,
        ],
      } as unknown as typeof electionResultsFixture;

      it('uses placeholders instead of rendering "null"', () => {
        const { container } = renderWithConfig({
          results: resultsWithNulls,
          translations: {
            electionResultsBanner: {
              ...hausaTranslations.electionResultsBanner,
              title: 'Sakamakon zaɓen shugaban ƙasar Najeriya na 2027',
            },
          },
        });

        const [firstRow] = within(screen.getByRole('list')).getAllByRole(
          'listitem',
        );

        expect(
          screen.getByRole('heading', {
            level: 2,
            name: 'Sakamakon zaɓen shugaban ƙasar Najeriya na 2027',
          }),
        ).toBeInTheDocument();
        expect(within(firstRow).getByText('APX')).toBeInTheDocument();
        expect(within(firstRow).getByText('–')).toBeInTheDocument();
        expect(
          within(firstRow).getByText('APX, Spread 35/36'),
        ).toBeInTheDocument();
        expect(container).not.toHaveTextContent(/null/);
      });

      it('keeps the region named with a hidden heading when there is no title', () => {
        renderWithConfig({ results: resultsWithNulls });

        expect(
          screen.getByRole('region', { name: 'Election results' }),
        ).toBeInTheDocument();
      });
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

      expect(screen.getByText('18 of 36 counted')).toBeInTheDocument();
    });

    it('should link the results button to the CTA', () => {
      renderWithConfig();

      expect(
        screen.getByRole('link', { name: 'Full results' }),
      ).toHaveAttribute('href', 'https://www.bbc.com/news/election-results');
    });

    it('should toggle the explainer sent with the results', () => {
      renderWithConfig();

      const toggle = screen.getByRole('button', {
        name: 'How this election works',
      });
      expect(toggle).toHaveAttribute('aria-expanded', 'false');
      expect(screen.getByText(/To win in the first round/)).toHaveClass(
        'visuallyHiddenText',
      );

      fireEvent.click(toggle);

      expect(toggle).toHaveAttribute('aria-expanded', 'true');
      const explainers = screen.getAllByText(/To win in the first round/);
      expect(explainers).toHaveLength(1);
      expect(explainers[0]).not.toHaveClass('visuallyHiddenText');
    });

    it('should show the explainer expanded without a toggle on AMP', () => {
      renderWithConfig({ isAmp: true });

      expect(screen.queryByRole('button')).not.toBeInTheDocument();
      expect(
        screen.getByRole('heading', { name: 'How this election works' }),
      ).toBeInTheDocument();
      const explainers = screen.getAllByText(/To win in the first round/);
      expect(explainers).toHaveLength(1);
      expect(explainers[0]).not.toHaveClass('visuallyHiddenText');
    });

    it('should give screen readers the explainer before the candidates', () => {
      renderWithConfig();

      const hiddenExplainer = screen.getByText(/To win in the first round/);

      expect(hiddenExplainer.nextElementSibling).toBe(screen.getByRole('list'));
    });

    it('should not render the explainer toggle without explainer text', () => {
      renderWithConfig({
        results: { ...electionResultsFixture, explainer: null },
      });

      expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });

    it('should render the last updated time in the service timezone', () => {
      renderWithConfig();

      expect(
        screen.getByText(
          lastUpdatedText('Last updated: 16 January 2027, 14:30 GMT'),
        ),
      ).toBeInTheDocument();
    });

    it('should format a translated last updated time in the service locale', () => {
      renderWithConfig({
        datetimeLocale: 'ha',
        translations: { electionResultsBanner: { lastUpdated: '|date|' } },
      });

      expect(screen.getByText(/16 Janairu 2027/)).toBeInTheDocument();
    });

    it('should fall back to an English last updated time in UK format', () => {
      renderWithConfig({ datetimeLocale: 'ha' });

      expect(
        screen.getByText(
          lastUpdatedText('Last updated: 16 January 2027, 14:30 GMT'),
        ),
      ).toBeInTheDocument();
    });

    it('should isolate the time as one LTR run without changing LTR text', () => {
      const { container } = renderWithConfig();

      expect(container.querySelector('bdi[dir="ltr"]')).toHaveTextContent(
        /^14:30 GMT$/,
      );
    });

    it.each([
      [
        'آخر تحديث: {{date}}',
        'آخر تحديث: 16 January 2027, 14:30 GMT',
        /^14:30 GMT$/,
      ],
      [
        'آخر تحديث: 15:30 (GMT+1)',
        'آخر تحديث: 15:30 (GMT+1)',
        /^15:30 \(GMT\+1\)$/,
      ],
    ])(
      'should keep the RTL label before the time for %s',
      (lastUpdated, expected, timestamp) => {
        const { container } = renderWithConfig({
          results: {
            ...electionResultsFixture,
            translations: {
              ...electionResultsFixture.translations,
              lastUpdated,
            },
          },
        });

        expect(screen.getByText(lastUpdatedText(expected))).toBeInTheDocument();
        expect(container.querySelector('bdi[dir="ltr"]')).toHaveTextContent(
          timestamp,
        );
      },
    );

    it.each([
      ['Last updated: |date|', 'Last updated: 16 January 2027, 14:30 GMT'],
      ['Last updated: {date}', 'Last updated: 16 January 2027, 14:30 GMT'],
      ['آخر تحديث', 'آخر تحديث'],
      ['Last updated: |time|', 'Last updated: |time|'],
    ])(
      'should render the lastUpdated template %s as %s',
      (lastUpdated, expected) => {
        renderWithConfig({
          results: {
            ...electionResultsFixture,
            translations: {
              ...electionResultsFixture.translations,
              lastUpdated,
            },
          },
        });

        expect(screen.getByText(lastUpdatedText(expected))).toBeInTheDocument();
      },
    );

    it.each([
      ['|returned| of |total| states', '18 of 36 states'],
      ['{returned} of {{total}} states', '18 of 36 states'],
      ['Counting is under way', 'Counting is under way'],
      ['|returned| of |states|', '18 of |states|'],
    ])(
      'should render the config spreadDescription %s as %s under the bars',
      (spreadDescription, expected) => {
        renderWithConfig({
          results: {
            ...electionResultsFixture,
            translations: {
              ...electionResultsFixture.translations,
              statesCounted: '{returned}/{total} jihohi',
              spreadDescription,
            },
          },
        });

        expect(screen.getByText(expected)).toBeInTheDocument();
        expect(screen.queryByText('18/36 jihohi')).not.toBeInTheDocument();
      },
    );

    it('should not fill |returned| or |total| in statesCounted', () => {
      renderWithConfig({
        results: {
          ...electionResultsFixture,
          translations: {
            ...electionResultsFixture.translations,
            statesCounted: '|returned| of |total|',
          },
        },
      });

      expect(screen.getByText('|returned| of |total|')).toBeInTheDocument();
    });

    it('should render the service translations', () => {
      renderWithConfig({ translations: hausaTranslations });

      expect(
        screen.getByText(
          lastUpdatedText(
            'Lokacin da aka sabunta bayani 16 January 2027, 14:30 GMT lokaci (GMT+1)',
          ),
        ),
      ).toBeInTheDocument();
      expect(
        screen.getByRole('heading', { name: 'Results' }),
      ).toBeInTheDocument();
      expect(screen.getByText('18 of 36 counted')).toBeInTheDocument();
      expect(
        screen.getByRole('link', { name: 'Kai tsaye' }),
      ).toBeInTheDocument();
    });

    it('should prefer config translations from the results data', () => {
      renderWithConfig({
        translations: hausaTranslations,
        results: {
          ...electionResultsFixture,
          translations: {
            ...electionResultsFixture.translations,
            results: 'Sakamako',
            statesCounted: '{returned}/{total} jihohi',
          },
        },
      });

      expect(
        screen.getByRole('heading', { name: 'Sakamako' }),
      ).toBeInTheDocument();
      expect(screen.getByText('18/36 jihohi')).toBeInTheDocument();
      expect(
        screen.getByRole('link', { name: 'Kai tsaye' }),
      ).toBeInTheDocument();
    });

    it.each([
      ['empty', ''],
      ['blank', '  '],
      ['null', null],
    ])(
      'should fall back to service translations when a config translation is %s',
      (_, value) => {
        renderWithConfig({
          translations: hausaTranslations,
          results: {
            ...electionResultsFixture,
            translations: {
              ...electionResultsFixture.translations,
              live: value,
            },
          },
        });

        expect(
          screen.getByRole('link', { name: 'Kai tsaye' }),
        ).toBeInTheDocument();
      },
    );

    it('should fall back to English when neither config nor service has a translation', () => {
      renderWithConfig({
        results: {
          ...electionResultsFixture,
          translations: { howItWorks: '' },
        },
      });

      expect(
        screen.getByRole('button', { name: 'How this election works' }),
      ).toBeInTheDocument();
    });
  });

  describe('live variant', () => {
    it('should render the LIVE label and last updated line above the title', () => {
      renderWithConfig({ variant: 'live' });

      const header = screen.getByRole('banner');
      const [liveRow, title] = Array.from(header.children);
      const [liveLabel, lastUpdated] = Array.from(liveRow.children);

      expect(liveLabel).toHaveTextContent('LIVE');
      expect(lastUpdated).toHaveTextContent(/^Last updated/);
      expect(title).toHaveTextContent('Presidential election 2027');
      expect(header.children).toHaveLength(2);
    });

    it('should visually hide the results heading', () => {
      renderWithConfig({ variant: 'live' });

      expect(
        screen.getByRole('heading', { level: 3, name: 'Results' }),
      ).toHaveClass('visuallyHiddenText');
    });

    it('should render the last updated line once', () => {
      renderWithConfig({ variant: 'live' });

      expect(screen.getAllByText(/Last updated/)).toHaveLength(1);
    });

    it('should not render the LIVE and full results links', () => {
      renderWithConfig({ variant: 'live' });

      expect(screen.queryByRole('link')).not.toBeInTheDocument();
    });

    it('should keep the explainer toggle', () => {
      renderWithConfig({
        variant: 'live',
      });

      expect(
        screen.getByRole('button', { name: 'How this election works' }),
      ).toBeInTheDocument();
    });

    it('should use config translations', () => {
      renderWithConfig({
        variant: 'live',
        results: { ...electionResultsFixture, translations: { live: 'KAI' } },
      });

      expect(screen.getByRole('banner')).toHaveTextContent('KAI');
    });

    it('should show only the status message when the data is disputed', () => {
      renderWithConfig({
        variant: 'live',
        results: {
          ...electionResultsFixture,
          status: ElectionStatus.DATA_DISPUTED,
        },
      });

      expect(screen.getByText('Disputed results')).toBeInTheDocument();
      expect(screen.queryByRole('list')).not.toBeInTheDocument();
      expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });
  });

  describe('topic variant', () => {
    it('should name the region by a visually hidden title', () => {
      renderWithConfig({ variant: 'topic' });

      const title = screen.getByRole('heading', {
        level: 2,
        name: 'Presidential election 2027',
      });

      expect(title).toHaveClass('visuallyHiddenText');
      expect(
        screen.getByRole('region', { name: 'Presidential election 2027' }),
      ).toBeInTheDocument();
      expect(screen.queryByRole('banner')).not.toBeInTheDocument();
    });

    it('should visually hide the results heading', () => {
      renderWithConfig({ variant: 'topic' });

      expect(
        screen.getByRole('heading', { level: 3, name: 'Results' }),
      ).toHaveClass('visuallyHiddenText');
    });

    it('should keep the links, explainer and last updated line', () => {
      renderWithConfig({ variant: 'topic' });

      expect(screen.getByRole('link', { name: /Full results/ })).toBeVisible();
      expect(
        screen.getByRole('button', { name: 'How this election works' }),
      ).toBeInTheDocument();
      expect(screen.getByText(/Last updated/)).toBeInTheDocument();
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

    it.each(['article', 'live'] as const)(
      'should be a single region named by the title in the %s variant',
      variant => {
        renderWithConfig({ variant });

        const regions = screen.getAllByRole('region');

        expect(regions).toHaveLength(1);
        expect(regions[0]).toHaveAccessibleName('Presidential election 2027');
        expect(regions[0]).toHaveAttribute(
          'aria-labelledby',
          screen.getByRole('heading', { level: 2 }).id,
        );
      },
    );

    it('should present the candidates as a list', () => {
      renderWithConfig();

      const list = screen.getByRole('list');

      expect(within(list).getAllByRole('listitem')).toHaveLength(4);
    });

    it('should give each link an accessible name', () => {
      renderWithConfig();

      expect(
        screen.getByRole('link', { name: 'LIVE results' }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole('link', { name: 'Full results' }),
      ).toBeInTheDocument();
    });

    describe('candidate screen reader sentences', () => {
      const getRows = () =>
        within(screen.getByRole('list')).getAllByRole('listitem');

      it('reads each candidate as one sentence and hides the visual fragments', () => {
        renderWithConfig();

        const [firstRow] = getRows();

        expect(
          within(firstRow).getByText(
            'Amina Example (APX), Votes: 34%, Spread 35/36',
          ),
        ).toBeInTheDocument();
        expect(
          within(firstRow).getByText('Amina Example (APX)'),
        ).toHaveAttribute('aria-hidden', 'true');
        expect(
          within(firstRow).getByText('34%').closest('[aria-hidden="true"]'),
        ).toBeInTheDocument();
      });

      it('reads the same sentences in the live variant', () => {
        renderWithConfig({ variant: 'live' });

        expect(
          within(getRows()[1]).getByText(
            'Bayo Sample (NDX), Votes: 29%, Spread 35/36',
          ),
        ).toBeInTheDocument();
      });

      it('shows the config spread label for every candidate', () => {
        renderWithConfig({
          results: {
            ...electionResultsFixture,
            translations: {
              ...electionResultsFixture.translations,
              spreadLabel: ' Spread 35/36 ',
            },
          },
        });

        getRows().forEach(row => {
          expect(within(row).getByText('Spread 35/36')).toBeInTheDocument();
        });
        expect(
          within(getRows()[1]).getByText(
            'Bayo Sample (NDX), Votes: 29%, Spread 35/36',
          ),
        ).toBeInTheDocument();
      });

      it.each([
        ['missing', undefined],
        ['empty', ''],
        ['blank', '   '],
      ])(
        'leaves out spread when the config spread label is %s',
        (_, spreadLabel) => {
          renderWithConfig({
            translations: hausaTranslations,
            results: {
              ...electionResultsFixture,
              translations: {
                ...electionResultsFixture.translations,
                spreadLabel,
              },
            },
          });

          expect(screen.queryByText(/Spread/)).not.toBeInTheDocument();
          expect(
            within(getRows()[1]).getByText('Bayo Sample (NDX), Votes: 29%'),
          ).toBeInTheDocument();
        },
      );

      it('includes the winner and leaves out spread for final results', () => {
        renderWithConfig({
          results: {
            ...electionResultsFixture,
            status: ElectionStatus.FINISHED,
            candidates: electionResultsFixture.candidates.map(
              (candidate, index) =>
                index === 0
                  ? {
                      ...candidate,
                      result: { ...candidate.result, outcome: true },
                    }
                  : candidate,
            ),
          },
        });

        const [winnerRow, secondRow] = getRows();

        expect(
          within(winnerRow).getByText(
            'Amina Example (APX), Winner, Votes: 34%',
          ),
        ).toBeInTheDocument();
        expect(
          within(secondRow).getByText('Bayo Sample (NDX), Votes: 29%'),
        ).toBeInTheDocument();
      });

      it('uses the translated votes label', () => {
        renderWithConfig({
          translations: hausaTranslations,
          results: {
            ...electionResultsFixture,
            translations: {
              votes: 'Ƙuri’u',
              spreadLabel: 'Yaɗuwa 35/36',
            },
          },
        });

        expect(
          within(getRows()[0]).getByText(
            'Amina Example (APX), Ƙuri’u: 34%, Yaɗuwa 35/36',
          ),
        ).toBeInTheDocument();
      });
    });

    it('should hide the decorative live dot and arrow from screen readers', () => {
      const { container } = renderWithConfig({});

      const toggle = screen.getByRole('button', {
        name: 'How this election works',
      });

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

      expect(
        screen.getByRole('button', { name: 'How this election works' }),
      ).toHaveAttribute('type', 'button');
    });

    it('shows the awaiting state from the results', () => {
      renderWithConfig({
        results: {
          ...electionResultsFixture,
          status: ElectionStatus.NOT_YET_STARTED,
        },
      });

      expect(
        screen.getByRole('heading', { level: 3, name: 'Awaiting results' }),
      ).toBeInTheDocument();
      expect(screen.queryByText(/Last updated/)).not.toBeInTheDocument();
    });

    it('shows the awaiting state when no status is sent and nothing is counted yet', () => {
      renderWithConfig({
        results: {
          ...electionResultsFixture,
          status: null,
          reporting: { returned: 0, total: 36, percentage: 0 },
          candidates: electionResultsFixture.candidates.map(candidate => ({
            ...candidate,
            result: {
              ...candidate.result,
              conditions: candidate.result.conditions.map(condition => ({
                ...condition,
                totalVotes: 0,
                votesPercentage: 0,
              })),
            },
          })),
        },
      });

      expect(
        screen.getByRole('heading', { level: 3, name: 'Awaiting results' }),
      ).toBeInTheDocument();
      expect(screen.queryByText(/Last updated/)).not.toBeInTheDocument();
    });

    describe('refresh text', () => {
      const refreshText = 'Refresh the page to update';

      it.each(['article', 'live', 'topic'] as const)(
        'shows the refresh text next to last updated while counting on the %s variant',
        variant => {
          renderWithConfig({
            variant,
            results: {
              ...electionResultsFixture,
              status: ElectionStatus.COUNTING,
            },
          });

          const lastUpdated = screen.getByText(
            lastUpdatedText('Last updated: 16 January 2027, 14:30 GMT'),
          );
          expect(lastUpdated.parentElement).toHaveTextContent(refreshText);
        },
      );

      it('uses the service translation', () => {
        renderWithConfig({
          translations: {
            electionResultsBanner: {
              ...hausaTranslations.electionResultsBanner,
              refreshText: 'Sabunta shafin',
            },
          },
        });

        expect(screen.getByText('Sabunta shafin')).toBeInTheDocument();
      });

      it.each([
        ['counting has not started', ElectionStatus.NOT_YET_STARTED],
        ['results are final', ElectionStatus.FINISHED],
        ['results are disputed', ElectionStatus.DATA_DISPUTED],
      ])('hides the refresh text when %s', (_, status) => {
        renderWithConfig({ results: { ...electionResultsFixture, status } });

        expect(screen.queryByText(refreshText)).not.toBeInTheDocument();
      });
    });

    it('shows the results heading while counting', () => {
      renderWithConfig({
        results: { ...electionResultsFixture, status: null },
      });

      expect(
        screen.getByText(
          lastUpdatedText('Last updated: 16 January 2027, 14:30 GMT'),
        ),
      ).toBeInTheDocument();

      expect(
        screen.getByRole('heading', { level: 3, name: 'Results' }),
      ).toBeInTheDocument();
    });

    it.each([
      [ElectionStatus.DATA_DISPUTED, 'Disputed results'],
      [ElectionStatus.DATA_NOT_AVAILABLE, 'The data is currently unavailable'],
    ])(
      'shows only the title, last updated and a message for %s',
      (status, message) => {
        renderWithConfig({ results: { ...electionResultsFixture, status } });

        expect(screen.getByText(message)).toBeInTheDocument();
        expect(
          screen.getByText(
            lastUpdatedText('Last updated: 16 January 2027, 14:30 GMT'),
          ),
        ).toBeInTheDocument();
        expect(screen.queryByRole('list')).not.toBeInTheDocument();
        expect(screen.queryByRole('link')).not.toBeInTheDocument();
        expect(screen.queryByRole('button')).not.toBeInTheDocument();
        expect(screen.queryByText(/of 36 counted/)).not.toBeInTheDocument();
      },
    );

    it('shows the full results with the tie heading for TIE_CONDITION', () => {
      renderWithConfig({
        results: {
          ...electionResultsFixture,
          status: ElectionStatus.TIE_CONDITION,
        },
      });

      expect(
        screen.getByRole('heading', { level: 3, name: 'No clear winner' }),
      ).toBeInTheDocument();
      expect(screen.getAllByRole('listitem')).toHaveLength(4);
      expect(screen.getByText('18 of 36 counted')).toBeInTheDocument();
      expect(
        screen.getByRole('button', { name: 'How this election works' }),
      ).toBeInTheDocument();
      expect(screen.queryByText('Winner')).not.toBeInTheDocument();
    });

    it('translates the tie heading', () => {
      renderWithConfig({
        results: {
          ...electionResultsFixture,
          status: ElectionStatus.TIE_CONDITION,
        },
        translations: {
          electionResultsBanner: {
            ...hausaTranslations.electionResultsBanner,
            tieCondition: 'Tie message from translations',
          },
        },
      });

      expect(
        screen.getByText('Tie message from translations'),
      ).toBeInTheDocument();
    });

    describe('tie between the top two candidates', () => {
      const withVotes = (votes: number[], isOthersIndex?: number) =>
        electionResultsFixture.candidates.map((candidate, index) => ({
          ...candidate,
          isOthers: index === isOthersIndex,
          result: {
            outcome: index === 0,
            conditions: candidate.result.conditions.map(condition => ({
              ...condition,
              totalVotes: votes[index],
            })),
          },
        }));

      it.each([null, ElectionStatus.COUNTING, ElectionStatus.FINISHED])(
        'shows the tie message instead of a winner when status is %s',
        status => {
          renderWithConfig({
            results: {
              ...electionResultsFixture,
              status,
              candidates: withVotes([500, 500, 300, 100]),
            },
          });

          expect(
            screen.getByRole('heading', { level: 3, name: 'No clear winner' }),
          ).toBeInTheDocument();
          expect(screen.queryByText('Winner')).not.toBeInTheDocument();
          expect(screen.getAllByRole('listitem')).toHaveLength(4);
        },
      );

      it('ignores the Others row when comparing the top two', () => {
        renderWithConfig({
          results: {
            ...electionResultsFixture,
            status: ElectionStatus.FINISHED,
            candidates: withVotes([500, 400, 300, 500], 3),
          },
        });

        expect(screen.queryByText('No clear winner')).not.toBeInTheDocument();
        expect(screen.getByText('Winner')).toBeInTheDocument();
      });

      it('keeps the disputed message over a computed tie', () => {
        renderWithConfig({
          results: {
            ...electionResultsFixture,
            status: ElectionStatus.DATA_DISPUTED,
            candidates: withVotes([500, 500, 300, 100]),
          },
        });

        expect(screen.getByText('Disputed results')).toBeInTheDocument();
        expect(screen.queryByText('No clear winner')).not.toBeInTheDocument();
      });

      it('keeps the declared winner when equal percentages have no vote totals', () => {
        renderWithConfig({
          results: {
            ...electionResultsFixture,
            status: ElectionStatus.FINISHED,
            candidates: electionResultsFixture.candidates.map(
              (candidate, index) => ({
                ...candidate,
                result: {
                  outcome: index === 0,
                  conditions: candidate.result.conditions.map(condition => ({
                    ...condition,
                    totalVotes: null,
                    votesPercentage: index < 2 ? 40 : 10,
                  })),
                },
              }),
            ),
          },
        });

        expect(screen.queryByText('No clear winner')).not.toBeInTheDocument();
        expect(screen.getByText('Winner')).toBeInTheDocument();
      });

      it('uses the config tie translation', () => {
        renderWithConfig({
          results: {
            ...electionResultsFixture,
            candidates: withVotes([500, 500, 300, 100]),
            translations: { tieCondition: 'Babu wanda ya yi nasara' },
          },
        });

        expect(screen.getByText('Babu wanda ya yi nasara')).toBeInTheDocument();
      });
    });

    it('shows only a declared winner for final results', () => {
      const results = {
        ...electionResultsFixture,
        status: ElectionStatus.FINISHED,
      };
      const { unmount } = renderWithConfig({ results });

      expect(screen.queryByText('Winner')).not.toBeInTheDocument();
      expect(
        screen.getByRole('heading', { name: 'Results' }),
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

    it.each([
      ['#8A2BE2', true],
      ['#2E8B57', false],
    ])(
      'picks the winner text colour for contrast on %s',
      (colour, isOnDark) => {
        renderWithConfig({
          results: {
            ...electionResultsFixture,
            status: ElectionStatus.FINISHED,
            candidates: electionResultsFixture.candidates.map(
              (candidate, index) => ({
                ...candidate,
                party: { ...candidate.party, colour },
                result: { ...candidate.result, outcome: index === 0 },
              }),
            ),
          },
        });

        const winnerBanner = screen.getByText('Winner').closest('div');
        expect(winnerBanner?.classList.contains('winnerOnDark')).toBe(isOnDark);
      },
    );

    it.each([
      ['null', null],
      ['blank', '   '],
    ])('names the results link in English when CTA.text is %s', (_, text) => {
      renderWithConfig({
        results: {
          ...electionResultsFixture,
          CTA: { ...electionResultsFixture.CTA, text },
          translations: null,
        },
      });

      expect(
        screen.getByRole('link', { name: 'See full results' }),
      ).toBeInTheDocument();
    });

    it('leaves out the live label on a live page that has ended', () => {
      renderWithConfig({ variant: 'live', showLiveLabel: false });

      expect(screen.queryByText('LIVE')).not.toBeInTheDocument();
      expect(screen.getByText(/Last updated/)).toBeInTheDocument();
    });

    it('does not render links without a destination', () => {
      renderWithConfig({
        results: {
          ...electionResultsFixture,
          CTA: { text: 'Full results', link: null },
          translations: null,
        },
      });

      expect(screen.queryByRole('link')).not.toBeInTheDocument();
    });
  });
});
