export type TimestampLocaleRules = {
  months: readonly string[];
};

const registeredRules = new Map<string, TimestampLocaleRules>();

export const registerTimestampLocale = (
  locale: string,
  rules: TimestampLocaleRules,
) => {
  registeredRules.set(locale.toLowerCase(), rules);
};

export const getTimestampLocaleRules = (locale: string) =>
  registeredRules.get(locale.toLowerCase());
