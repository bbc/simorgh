import useOptimizelyVariation, {
  ExperimentType,
} from '#app/hooks/useOptimizelyVariation';
import { MY_BBC_LABEL_EXPERIMENT_NAME } from './config';

const useMyBBCLabelVariation = () =>
  useOptimizelyVariation({
    experimentName: MY_BBC_LABEL_EXPERIMENT_NAME,
    experimentType: ExperimentType.SERVER_SIDE,
  });

export default useMyBBCLabelVariation;
