import { ServiceContext } from '../../contexts/ServiceContext';
import { ServiceConfig } from '../../models/types/serviceConfig';
import { render } from '../react-testing-library-with-providers';
import CopyrightContainer from './index';

const CopyrightWithContext = (
  copyrightText: string,
  contextStub: ServiceConfig,
) => (
  <ServiceContext.Provider value={contextStub}>
    <CopyrightContainer>{copyrightText}</CopyrightContainer>
  </ServiceContext.Provider>
);

const newsServiceContextStub = {
  dir: 'ltr',
  lang: 'en-GB',
  imageCopyrightOffscreenText: 'Image source, ',
};

const persianServiceContextStub = {
  dir: 'rtl',
  lang: 'fa',
  imageCopyrightOffscreenText: ' ، منبع تصویر',
};

it('should render Copyright with news service context', () => {
  const { container } = render(
    CopyrightWithContext(
      'This is some copyright text',
      newsServiceContextStub as ServiceConfig,
    ),
  );

  const copyright = container.querySelector('p[role="text"]');

  expect(copyright).toBeInTheDocument();
  expect(copyright).toHaveTextContent('Image source,');
  expect(copyright).toHaveTextContent('This is some copyright text');
});

it('should render Copyright with persian service context', () => {
  const { container } = render(
    CopyrightWithContext(
      'Getty Images',
      persianServiceContextStub as ServiceConfig,
    ),
  );

  const copyright = container.querySelector('p[role="text"]');

  expect(copyright).toBeInTheDocument();
  expect(copyright).toHaveTextContent('منبع تصویر');
  expect(copyright).toHaveTextContent('Getty Images');
});
