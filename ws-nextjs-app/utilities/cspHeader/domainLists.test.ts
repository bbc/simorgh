import { advertisingServiceCountryDomains, bbcDomains } from './domainLists';

describe('CSP domain lists', () => {
  it('allows the BBC domains', () => {
    expect(bbcDomains).toEqual([
      '*.bbc.co.uk',
      '*.bbc.com',
      '*.bbci.co.uk',
      '*.bbci.com',
    ]);
  });

  it.each([
    ['in', 'https://*.google.co.in'],
    ['br', 'https://*.google.com.br'],
    ['jp', 'https://*.google.co.jp'],
    ['ng', 'https://*.google.com.ng'],
  ])('selects the advertising domain for %s', (iso, domain) => {
    expect(advertisingServiceCountryDomains(iso)).toEqual([{ iso, domain }]);
  });

  it('does not add an advertising domain for an unknown country', () => {
    expect(advertisingServiceCountryDomains('unknown')).toEqual([]);
  });
});
