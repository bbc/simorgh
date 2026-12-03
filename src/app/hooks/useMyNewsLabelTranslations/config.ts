import { Services } from '#app/models/types/global';
import type { VariationOf } from '#app/components/Experiment/experiments';

export const MY_BBC_LABEL_EXPERIMENT_NAME = 'newswb_ws_brasil_my_bbc_label';
// Provisional variation key: confirm against the Optimizely experiment setup.
export const MY_BBC_LABEL_EXPERIMENT_VARIANT: VariationOf<
  typeof MY_BBC_LABEL_EXPERIMENT_NAME
> = 'my_bbc_label';
export const MY_BBC_LABEL_EXPERIMENT_SERVICE: Services = 'portuguese';

// Provisional copy: pending BBC News Brasil Editorial / UX approval.
export const MY_BBC_LABEL = 'Minha BBC';
export const MY_BBC_GUEST_TITLE = 'Bem-vindo à Minha BBC';
