import { getTimestampLocaleRules } from '#app/lib/locales/timestamp/registry';
import type { TimestampFormat } from '#app/lib/utilities/timestamp';

const getDayAndMonthFormat = (locale: string): TimestampFormat =>
  getTimestampLocaleRules(locale)?.dayMonthFormat ?? 'D MMMM';

export default getDayAndMonthFormat;
