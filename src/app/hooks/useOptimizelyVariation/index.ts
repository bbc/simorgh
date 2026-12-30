/* eslint-disable react-hooks/rules-of-hooks */
import useServerSide from './useServerSide';
import useClientSide from './useClientSide';

export enum ExperimentType {
  CLIENT_SIDE = 'client side experiment',
  SERVER_SIDE = 'server side experiment',
}

type Props = {
  experimentName: string;
  overrideAttributes?: Record<string, string>;
  experimentType: ExperimentType;
  shouldActivate?: boolean;
  activationKey?: string;
};

export default ({
  experimentName,
  overrideAttributes,
  experimentType,
  shouldActivate = true,
  activationKey,
}: Props) => {
  if (!experimentName) return null;

  let variation: string | null;
  if (experimentType === ExperimentType.SERVER_SIDE) {
    variation = useServerSide(experimentName, shouldActivate, activationKey);
  } else {
    variation = useClientSide({
      experimentName,
      overrideAttributes,
    });
  }

  return variation;
};
