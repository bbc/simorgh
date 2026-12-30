import {
  render,
  screen,
} from '#app/components/react-testing-library-with-providers';
import ConsentBanner from '.';

jest.mock('./index.canonical', () => () => <div>Canonical Cookie banner</div>);

describe('Consent Banner Container', () => {
  it.each([
    ['AMP', { isAmp: true }],
    ['Lite', { isLite: true }],
  ])('should return null on %s pages', (_, options) => {
    const { container } = render(<ConsentBanner />, options);
    expect(container).toBeEmptyDOMElement();
  });

  it('should render the canonical banner on canonical pages', () => {
    render(<ConsentBanner />);
    expect(screen.getByText('Canonical Cookie banner')).toBeInTheDocument();
  });
});
