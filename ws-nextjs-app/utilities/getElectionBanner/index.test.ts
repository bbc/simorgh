import { Services } from '#app/models/types/global';
import localElectionResults from '#app/pages/ArticlePage/ArticleElectionResults/fixtures';
import getElectionBanner from '.';

describe('getElectionBanner', () => {
  const originalEnvironment = process.env.SIMORGH_APP_ENV;

  afterEach(() => {
    process.env.SIMORGH_APP_ENV = originalEnvironment;
  });

  it.each<[string, Services]>([
    ['local', 'hausa'],
    ['local', 'pidgin'],
    ['test', 'hausa'],
  ])('returns the fixture in %s for %s', (environment, service) => {
    process.env.SIMORGH_APP_ENV = environment;

    expect(getElectionBanner({ service })).toBe(localElectionResults);
  });

  it.each<[string, Services]>([
    ['local', 'arabic'],
    ['test', 'pidgin'],
    ['test', 'arabic'],
    ['live', 'hausa'],
    ['live', 'pidgin'],
  ])('returns null in %s for %s', (environment, service) => {
    process.env.SIMORGH_APP_ENV = environment;

    expect(getElectionBanner({ service })).toBeNull();
  });

  it.each(['local', 'test', 'live'])(
    'prefers election results sent by the BFF in %s',
    environment => {
      process.env.SIMORGH_APP_ENV = environment;
      const electionBanner = { ...localElectionResults, title: 'From the BFF' };

      expect(getElectionBanner({ electionBanner, service: 'arabic' })).toBe(
        electionBanner,
      );
    },
  );
});
