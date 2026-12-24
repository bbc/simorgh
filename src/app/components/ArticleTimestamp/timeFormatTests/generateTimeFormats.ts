import fs from 'fs';
import path from 'path';
import services from '#utilities/serviceConfigs';
import { ServiceConfig } from '#app/models/types/serviceConfig';
import { timestampsFixtures, format, Fixture } from './testUtils';

const filePath = path.join(__dirname, './expectedFormats.json');

const fixtures = Object.keys(timestampsFixtures) as Fixture[];

const formatFixtures = ({
  datetimeLocale,
  timezone,
  altCalendar,
}: ServiceConfig) =>
  Object.fromEntries(
    fixtures.map(fixture => [
      fixture,
      format({ datetimeLocale, timezone, fixture, altCalendar }),
    ]),
  );

const generateTimeFormats = () => {
  const timeFormats = Object.fromEntries(
    Object.entries(services).map(([service, variants]) => [
      service,
      Object.fromEntries(
        Object.entries(variants as Record<string, ServiceConfig>).map(
          ([variant, config]) => [variant, formatFixtures(config)],
        ),
      ),
    ]),
  );
  const generatedJSON = JSON.stringify(timeFormats, null, 2);
  fs.writeFile(filePath, generatedJSON, 'utf8', error => {
    if (!error) {
      // eslint-disable-next-line no-console
      console.info('done');
    } else {
      // eslint-disable-next-line no-console
      console.info('An Error Occurred -- ', error);
    }
  });
};

generateTimeFormats();
