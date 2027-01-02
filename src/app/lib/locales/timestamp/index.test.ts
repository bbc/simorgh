import fs from 'fs';
import path from 'path';
import formatAbsoluteTimestamp from '#lib/utilities/timestamp/formatAbsoluteTimestamp';
import { getTimestampLocaleRules, registerTimestampLocale } from './registry';

const servicesDirectory = path.resolve(__dirname, '../../config/services');

const serviceConfigFiles = fs
  .readdirSync(servicesDirectory)
  .filter(file => /^[a-z]+\.ts$/.test(file) && file !== 'index.ts');

describe('Timestamp locales', () => {
  it.each(serviceConfigFiles)(
    'registers 12 months for every datetimeLocale in %s',
    async file => {
      const { service } = await import(`../../config/services/${file}`);

      const datetimeLocales = Object.values<{ datetimeLocale?: string }>(
        service ?? {},
      )
        .map(config => config.datetimeLocale)
        .filter(Boolean) as string[];

      expect(datetimeLocales.length).toBeGreaterThan(0);
      datetimeLocales.forEach(datetimeLocale => {
        expect(getTimestampLocaleRules(datetimeLocale)?.months).toHaveLength(
          12,
        );
      });
    },
  );

  it('formats month names from the registered locale rather than Intl', () => {
    registerTimestampLocale('xx-test', {
      months: Array.from({ length: 12 }, (_, index) => `Month${index + 1}`),
    });

    expect(
      formatAbsoluteTimestamp({
        timestamp: new Date('2026-06-12T12:00:00Z').getTime(),
        format: 'D MMMM YYYY',
        locale: 'xx-test',
        timezone: 'GMT',
      }),
    ).toBe('12 Month6 2026');
  });
});
