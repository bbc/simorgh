import readme from './README.md';
import RoundedPlayButton from './index';
import metadata from './metadata.json';

export default {
  title: 'Components/RoundedPlayButton',
  component: RoundedPlayButton,
  parameters: {
    metadata,
    docs: { readme },
  },
};

export const Default = () => <RoundedPlayButton />;
