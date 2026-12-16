import { Toggles } from '#app/models/types/global';

type ReducerProps = {
  toggleState: Toggles;
  action: {
    type: string;
    data: {
      toggles: Record<string, unknown> & {
        ads?: {
          enabled?: boolean | null;
        };
      };
    };
  };
};

const adsEnabled = ({ data }: { data: ReducerProps['action']['data'] }) =>
  data?.toggles?.ads?.enabled ?? false;

export default (
  toggleState: ReducerProps['toggleState'],
  action: ReducerProps['action'],
) => {
  const { type, data } = action;
  switch (type) {
    case 'UPDATE_TOGGLE_STATE':
      return {
        ...toggleState,
        ...data.toggles,
        ads: {
          enabled: adsEnabled({ data }),
        },
      };
    default:
      return toggleState;
  }
};
