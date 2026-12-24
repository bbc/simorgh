import FauxHeadlineContainer from '.';
import blocksSingleFragment from '#app/components/HeadingBlock/fixtures';
import { ServiceContext } from '../../../contexts/ServiceContext';

const headline = blocksSingleFragment('This is a headline.', []);

const Component = () => (
  <ServiceContext.Provider value={{ service: 'news' }}>
    <FauxHeadlineContainer type="fauxHeadline" blocks={headline} />
  </ServiceContext.Provider>
);

export default {
  title: 'Containers/Faux Headline',
  Component,
  parameters: { chromatic: { disable: true } },
};

export const FauxHeadline = Component;
