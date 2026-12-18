import '#app/lib/locales/timestamp/ar';
import '#app/lib/locales/timestamp/bn';
import '#app/lib/locales/timestamp/gu';
import '#app/lib/locales/timestamp/hi';
import '#app/lib/locales/timestamp/mr';
import '#app/lib/locales/timestamp/my';
import '#app/lib/locales/timestamp/ne';
import '#app/lib/locales/timestamp/pa-in';
import '#app/lib/locales/timestamp/ps';
import '#app/lib/locales/timestamp/ta';
import {
  getDurationInSeconds,
  sanitiseLocale,
  withArabicComma,
  translateDigits,
  applyFormat,
  DurationFormat,
} from '.';

describe('Temporal Helper functions', () => {
  describe('getDurationInSeconds', () => {
    describe('valid duration input', () => {
      it.each([
        ['PT0S', 0],
        ['PT45S', 45],
        ['PT30M', 1800],
        ['PT1H30M45S', 5445],
        ['P1DT2H3M4S', 93784],
        ['PT1.5H', 5400],
        ['PT1,5H', 5400],
        ['PT1H30.5M', 5430],
        ['PT1M1.5S', 61.5],
        ['PT2.05M', 123],
        ['+PT30M', 1800],
        ['pt30m', 1800],
        ['P1DT', 86400],
        ['P0Y0M1DT30M', 88200],
        ['P0W1D', 86400],
        ['P0Y0M0W', 0],
      ])('parses %s to %i total seconds', (duration, expectedSeconds) => {
        expect(getDurationInSeconds(duration)).toEqual(expectedSeconds);
      });
    });

    describe('duration input with calendar units', () => {
      it.each(['P1W', 'P1M', 'P1Y', 'P1Y0M1D', 'P0Y1M1D', 'P1W1D'])(
        'falls back to 0 seconds for %p',
        duration => {
          expect(getDurationInSeconds(duration)).toEqual(0);
        },
      );
    });

    describe('negative duration input', () => {
      it.each(['-PT1S', '-PT1H30M45S'])(
        'falls back to 0 seconds for %p',
        duration => {
          expect(getDurationInSeconds(duration)).toEqual(0);
        },
      );
    });

    describe('invalid duration input', () => {
      it.each([
        'garbage',
        '',
        'P',
        'PT',
        'P1.5D',
        'PT1.5H30M',
        `PT${'9'.repeat(400)}S`,
      ])('falls back to 0 seconds for invalid duration %p', duration => {
        expect(getDurationInSeconds(duration)).toEqual(0);
      });
    });

    it('does not depend on the global Temporal API', () => {
      const originalTemporal = globalThis.Temporal;
      try {
        // @ts-expect-error - simulating an environment without Temporal support
        delete globalThis.Temporal;
        expect(getDurationInSeconds('PT1H30M')).toEqual(5400);
      } finally {
        globalThis.Temporal = originalTemporal;
      }
    });
  });

  describe('sanitiseLocale', () => {
    describe('valid locale input', () => {
      it.each([
        ['en-GB', 'en-GB'],
        ['en-gb', 'en-GB'],
        ['en_GB', 'en-GB'],
        ['ar', 'ar'],
        ['fa', 'fa'],
        ['fa_af', 'fa-AF'],
        ['fa-AF', 'fa-AF'],
        ['fa-af', 'fa-AF'],
      ])(
        'normalises %p to %p so the output is a valid BCP 47 language tag',
        (locale, expected) => {
          expect(sanitiseLocale(locale)).toEqual(expected);
        },
      );
    });

    describe('invalid locale input', () => {
      it('falls back to en-GB for an unparseable locale', () => {
        expect(sanitiseLocale('not a locale!!')).toEqual('en-GB');
      });
    });
  });

  describe('withArabicComma', () => {
    it('replaces commas with the Arabic comma', () => {
      expect(withArabicComma('1,234,567')).toEqual('1،234،567');
    });

    it('replaces multiple adjacent commas', () => {
      expect(withArabicComma('1,,2')).toEqual('1،،2');
    });

    it('returns the string unchanged when it has no commas', () => {
      expect(withArabicComma('no commas here')).toEqual('no commas here');
    });
  });

  describe('translateDigits', () => {
    it.each([
      [5, 1, '5'],
      [5, 2, '05'],
      [5, 3, '005'],
      [12, 2, '12'],
    ])(
      'formats %i with minDigits %i as %p for en-GB',
      (value, minDigits, expected) => {
        expect(translateDigits(value, minDigits, 'en-GB')).toEqual(expected);
      },
    );

    it.each([
      ['my', '၀၅'],
      ['bn', '০৫'],
      ['ne', '०५'],
      ['fa', '۰۵'],
      ['fa-AF', '۰۵'],
      ['ps', '۰۵'],
      ['ar-EG', '٠٥'],
      ['mr-IN', '05'],
      ['ps-AF', '۰۵'],
    ])('translates digits into the %p numeral system', (locale, expected) => {
      expect(translateDigits(5, 2, locale)).toEqual(expected);
    });
  });

  describe('locale numbering system overrides', () => {
    afterEach(() => {
      jest.restoreAllMocks();
    });

    it('forces Eastern Arabic numerals for the `ps` locale', () => {
      const numberFormatSpy = jest.spyOn(Intl, 'NumberFormat');

      translateDigits(5, 2, 'ps');

      expect(numberFormatSpy).toHaveBeenCalledWith(
        'ps-u-nu-arabext',
        expect.objectContaining({
          minimumIntegerDigits: 2,
          useGrouping: false,
        }),
      );
    });

    it('falls back to Eastern Arabic numerals when the runtime ignores arabext', () => {
      const NativeNumberFormat = Intl.NumberFormat;

      jest.spyOn(Intl, 'NumberFormat').mockImplementation(
        () =>
          new NativeNumberFormat('en-GB', {
            minimumIntegerDigits: 2,
            useGrouping: false,
          }),
      );

      expect(translateDigits(5, 2, 'ps')).toEqual('۰۵');
    });

    it.each([
      ['my', 'my-u-nu-mymr', '၀၅'],
      ['ne', 'ne-u-nu-deva', '०५'],
      ['bn', 'bn-u-nu-beng', '০৫'],
    ])(
      'forces native numerals for the `%s` locale',
      (locale, expectedLocale, expected) => {
        const numberFormatSpy = jest.spyOn(Intl, 'NumberFormat');

        expect(translateDigits(5, 2, locale)).toEqual(expected);
        expect(numberFormatSpy).toHaveBeenCalledWith(
          expectedLocale,
          expect.objectContaining({
            minimumIntegerDigits: 2,
            useGrouping: false,
          }),
        );
      },
    );

    it.each([
      ['my', '၀၅'],
      ['ne', '०५'],
      ['bn', '০৫'],
    ])(
      'falls back to native numerals for `%s` when the runtime ignores the numbering system',
      (locale, expected) => {
        const NativeNumberFormat = Intl.NumberFormat;

        jest.spyOn(Intl, 'NumberFormat').mockImplementation(
          () =>
            new NativeNumberFormat('en-GB', {
              minimumIntegerDigits: 2,
              useGrouping: false,
            }),
        );

        expect(translateDigits(5, 2, locale)).toEqual(expected);
      },
    );

    // TO DO - debug
    it.each([
      ['ar', 'ar-u-nu-latn'],
      ['gu', 'gu-u-nu-latn'],
      ['hi', 'hi-u-nu-latn'],
      ['mr', 'mr-u-nu-latn'],
      ['pa-IN', 'pa-IN-u-nu-latn'],
      ['ta', 'ta-u-nu-latn'],
    ])(
      'forces Latin numerals for the `%s` locale',
      (locale, expectedLocale) => {
        const numberFormatSpy = jest.spyOn(Intl, 'NumberFormat');

        expect(translateDigits(5, 2, locale)).toEqual('05');
        expect(numberFormatSpy).toHaveBeenCalledWith(
          expectedLocale,
          expect.objectContaining({
            minimumIntegerDigits: 2,
            useGrouping: false,
          }),
        );
      },
    );

    it('forces Devanagari numerals for the `ne` locale', () => {
      const numberFormatSpy = jest.spyOn(Intl, 'NumberFormat');

      translateDigits(5, 2, 'ne');

      expect(numberFormatSpy).toHaveBeenCalledWith(
        'ne-u-nu-deva',
        expect.objectContaining({
          minimumIntegerDigits: 2,
          useGrouping: false,
        }),
      );
    });

    it('falls back to Nepali numerals when the runtime ignores deva', () => {
      const NativeNumberFormat = Intl.NumberFormat;

      jest.spyOn(Intl, 'NumberFormat').mockImplementation(
        () =>
          new NativeNumberFormat('en-GB', {
            minimumIntegerDigits: 2,
            useGrouping: false,
          }),
      );

      expect(translateDigits(5, 2, 'ne')).toEqual('०५');
    });

    it('leaves locales without an explicit override unchanged', () => {
      const numberFormatSpy = jest.spyOn(Intl, 'NumberFormat');

      translateDigits(5, 2, 'fa');

      expect(numberFormatSpy).toHaveBeenCalledWith(
        'fa',
        expect.objectContaining({
          minimumIntegerDigits: 2,
          useGrouping: false,
        }),
      );
    });

    it('resolves arabext unicode extension to the Eastern Arabic system', () => {
      expect(
        new Intl.NumberFormat('ps-u-nu-arabext').resolvedOptions()
          .numberingSystem,
      ).toEqual('arabext');
    });
  });

  describe('applyFormat', () => {
    describe('when format is provided', () => {
      it.each<[DurationFormat, string]>([
        ['mm,ss', '05,09'],
        ['h:mm:ss', '1:05:09'],
        ['m', '5'],
      ])('replaces the %p format token', (format, expected) => {
        expect(
          applyFormat({
            format,
            hours: 1,
            minutes: 5,
            seconds: 9,
            sanitisedLocale: 'en-GB',
          }),
        ).toEqual(expected);
      });

      it.each<[DurationFormat, string]>([
        ['h:h', '1:1'],
        ['mm:mm', '05:05'],
        ['m:m', '5:5'],
        ['ss:ss', '09:09'],
      ])('replaces every occurrence in the %p format', (format, expected) => {
        expect(
          applyFormat({
            format,
            hours: 1,
            minutes: 5,
            seconds: 9,
            sanitisedLocale: 'en-GB',
          }),
        ).toEqual(expected);
      });

      it.each<[DurationFormat, string]>([
        ['mm,ss', '۰۵,۰۹'],
        ['h:mm:ss', '۱:۰۵:۰۹'],
        ['m', '۵'],
      ])(
        'replaces the %p format token for a non en-GB locale',
        (format, expected) => {
          expect(
            applyFormat({
              format,
              hours: 1,
              minutes: 5,
              seconds: 9,
              sanitisedLocale: 'fa',
            }),
          ).toEqual(expected);
        },
      );
    });

    describe('when format is not provided', () => {
      it('uses mm:ss when hours is 0', () => {
        expect(
          applyFormat({
            hours: 0,
            minutes: 5,
            seconds: 9,
            sanitisedLocale: 'en-GB',
          }),
        ).toEqual('05:09');
      });

      it('uses h:mm:ss when hours is greater than 0', () => {
        expect(
          applyFormat({
            hours: 1,
            minutes: 5,
            seconds: 9,
            sanitisedLocale: 'en-GB',
          }),
        ).toEqual('1:05:09');
      });

      it('pads minutes and seconds to 2 digits at the zero boundary', () => {
        expect(
          applyFormat({
            hours: 0,
            minutes: 0,
            seconds: 0,
            sanitisedLocale: 'en-GB',
          }),
        ).toEqual('00:00');
      });

      it.each([
        ['my', '၀၅:၀၉'],
        ['bn', '০৫:০৯'],
        ['ne', '०५:०९'],
        ['fa', '۰۵:۰۹'],
        ['fa-AF', '۰۵:۰۹'],
        ['ps', '۰۵:۰۹'],
      ])('translates digits for locale %p', (sanitisedLocale, expected) => {
        expect(
          applyFormat({ hours: 0, minutes: 5, seconds: 9, sanitisedLocale }),
        ).toEqual(expected);
      });
    });
  });
});
