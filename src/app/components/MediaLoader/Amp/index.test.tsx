import fs from 'fs';
import path from 'path';
import BASE64_PLACEHOLDER_IMAGE from '#app/components/Image/base64Placeholder';
import {
  act,
  render,
} from '#app/components/react-testing-library-with-providers';
import Amp from './index';

const mockAmpIframeUrl = 'https://www.bbc.com/news/av-embeds/123456789';

describe('Amp', () => {
  it('should keep the stylesheet placeholder image in sync with BASE64_PLACEHOLDER_IMAGE', () => {
    const stylesheet = fs.readFileSync(
      path.join(__dirname, 'index.module.scss'),
      'utf8',
    );

    expect(stylesheet).toContain(`url('${BASE64_PLACEHOLDER_IMAGE}')`);
  });
  it('should render an amp-iframe with the correct attributes', async () => {
    let container;

    await act(async () => {
      ({ container } = render(<Amp src={mockAmpIframeUrl} />));
    });

    const ampIframe = (container as unknown as HTMLElement).querySelector(
      'amp-iframe',
    );

    expect(ampIframe).toBeInTheDocument();
  });

  it('should render amp-iframe placeholder', async () => {
    let container;

    await act(async () => {
      ({ container } = render(<Amp src={mockAmpIframeUrl} />));
    });

    const ampImg = (container as unknown as HTMLElement).querySelector(
      'amp-iframe > div',
    );

    expect(ampImg).toBeInTheDocument();
  });
});
