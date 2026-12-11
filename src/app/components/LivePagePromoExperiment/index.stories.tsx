import { LivePagePromo } from './getLivePageBlock';
import pidginLivePageBlock from './fixtureData';
import metadata from './metadata.json';
import readme from './README.md';
import LivePagePromoExperiment from '.';

interface Props {
  livePage: LivePagePromo;
}

const Component = ({ livePage }: Props) => (
  <LivePagePromoExperiment livePage={livePage} />
);

export default {
  title: 'Components/LivePagePromoExperiment',
  Component,
  parameters: {
    docs: { readme },
    metadata,
    chromatic: {
      viewports: [
        240, // Group 0
        360, // Group 1
        400, // Group 2
        600, // Group 3
      ],
    },
  },
};

export const WithLivePage = () => <Component livePage={pidginLivePageBlock} />;

WithLivePage.globals = {
  service: { service: 'pidgin', variant: 'default' },
};
