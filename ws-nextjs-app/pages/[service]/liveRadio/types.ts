import { ATIData } from '#app/components/ATIAnalytics/types';
import { Curation } from '#app/models/types/curationData';

export type LiveRadioTipoPageData = {
  title: string;
  description: string;
  curations: Curation[];
  metadata: { type?: string; atiAnalytics: ATIData };
};
