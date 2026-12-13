import { render, screen } from '@testing-library/react';
import { ToggleContextProvider } from '#contexts/ToggleContext';
import { ServiceContextProvider } from '../../../contexts/ServiceContext';
import ThemeProvider from '../../ThemeProvider';
import RelatedContentItem from '.';
import { RelatedContentData, RelatedContentItemWithCaption } from '../fixture';
import { Services, Toggles } from '../../../models/types/global';

jest.mock('../../ThemeProvider');

type Props = {
  fixtureData: object;
  service?: Services;
  toggles?: Toggles;
};

const RelatedContentItemFixture = ({
  fixtureData,
  service = 'mundo',
  toggles,
}: Props) => (
  <ThemeProvider service={service} variant="default">
    <ServiceContextProvider service={service}>
      <ToggleContextProvider toggles={toggles}>
        <RelatedContentItem
          item={fixtureData}
          ariaLabelledBy="RelatedContent"
        />
      </ToggleContextProvider>
    </ServiceContextProvider>
  </ThemeProvider>
);

describe('Optimo Related Content Promo Item', () => {
  it('should render Related Content when given appropriate data', () => {
    render(<RelatedContentItemFixture fixtureData={RelatedContentData[0]} />);

    const altText = screen.getByAltText('Keyframe #2');
    const heading = screen.getByText(
      'Bayelsa election: Thugs enta my house destroy my property - Seriake Dickson',
    );
    const timestamp = screen.getByText('17 febrero 2020');

    expect(altText).toBeInTheDocument();
    expect(heading).toBeInTheDocument();
    expect(timestamp).toBeInTheDocument();
  });

  it('should render an image when a caption is present', () => {
    render(
      <RelatedContentItemFixture
        fixtureData={RelatedContentItemWithCaption[0]}
      />,
    );
    const image = screen.getByRole('img');
    const altText = screen.getByAltText(
      'A Sudanese man gathers branches as he a builds a new roof for his destroyed house in Abyei.',
    );
    expect(altText).toBeInTheDocument();
    expect(image).toBeInTheDocument();
  });

  it('should size the thumbnail to its rendered width on desktop', () => {
    const { container } = render(
      <RelatedContentItemFixture fixtureData={RelatedContentData[0]} />,
    );

    expect(container.querySelector('[sizes]')).toHaveAttribute(
      'sizes',
      '(min-width: 37.5rem) 120px, 100vw',
    );
  });

  it('should size the thumbnail for small screens when the mobile sizes toggle is enabled', () => {
    const { container } = render(
      <RelatedContentItemFixture
        fixtureData={RelatedContentData[0]}
        toggles={{ thumbnailMobileSizes: { enabled: true } }}
      />,
    );

    expect(container.querySelector('[sizes]')).toHaveAttribute(
      'sizes',
      '(min-width: 37.5rem) 120px, (min-width: 25rem) 109px, 75px',
    );
  });

  it('should return null if no data is passed', () => {
    const { container } = render(
      <RelatedContentItemFixture fixtureData={{}} />,
    );
    expect(container).toBeEmptyDOMElement();
  });
});
