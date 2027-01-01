import type { Translations } from './translations';

export enum ElectionStatus {
  NOT_YET_STARTED = 'NOT_YET_STARTED',
  COUNTING = 'COUNTING',
  FINISHED = 'FINISHED',
  DATA_DISPUTED = 'DATA_DISPUTED',
  DATA_NOT_AVAILABLE = 'DATA_NOT_AVAILABLE',
  TIE_CONDITION = 'TIE_CONDITION',
}

export enum ElectionMetric {
  VOTE = 'vote',
  GEOGRAPHIC_SPREAD = 'geographic-spread',
}

export type ElectionCondition = {
  id: ElectionMetric;
  totalVotes?: number | null;
  votesPercentage?: number | null;
  achievedAreas?: number | null;
};

export type ElectionCandidate = {
  id: number;
  name: string;
  shortName: string;
  image: string;
  party: {
    name: string;
    shortName: string;
    colour: string;
  };
  isOthers?: boolean | null;
  result: {
    conditions: ElectionCondition[];
    outcome: boolean | null;
  };
};

export type WinningCondition = {
  id: ElectionMetric;
  requiredAreas?: number | null;
  thresholdPerArea?: {
    operator: string | null;
    value: number | null;
  } | null;
};

type ElectionConfigOnlyTranslationKey = 'statesCounted' | 'spreadLabel';

export type ElectionTranslationKey =
  | keyof NonNullable<Translations['electionResultsBanner']>
  | ElectionConfigOnlyTranslationKey;

export type ElectionTranslations = Partial<
  Record<ElectionTranslationKey, string | null>
>;

export type ElectionResults = {
  title?: string | null;
  stage: {
    current: number | null;
    maximum: number | null;
    label: string | null;
  };
  status: ElectionStatus | null;
  lastUpdated: number;
  source: {
    name: string | null;
  };
  reporting: {
    returned: number;
    total: number;
    percentage: number;
  };
  winningConditions: WinningCondition[];
  bannerImage: string;
  CTA: {
    text: string | null;
    link: string | null;
  };
  candidates: ElectionCandidate[];
  explainer?: string | null;
  translations?: ElectionTranslations | null;
};
