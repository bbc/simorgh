import {
  render,
  screen,
} from '#app/components/react-testing-library-with-providers';
import ErrorMain from './index';

const messaging = {
  statusCode: '404',
  title: 'Page cannot be found',
  message: 'We could not find the page you asked for.',
  solutions: ['Check the web address', 'Refresh your browser'],
  callToActionFirst: 'Alternatively, visit the ',
  callToActionLinkText: 'BBC News homepage',
  callToActionLinkUrl: 'https://www.bbc.com/news',
  callToActionLast: '.',
};

describe('ErrorMain', () => {
  it('renders the error content, semantics and call to action', () => {
    render(<ErrorMain {...messaging} />, { service: 'news' });

    const main = screen.getByRole('main');
    const heading = screen.getByRole('heading', { level: 1 });
    const statusCode = screen.getByText('404');

    expect(main).toBeInTheDocument();
    expect(heading).toHaveAttribute('id', 'content');
    expect(heading).toHaveAttribute('tabindex', '-1');
    expect(heading).toHaveAttribute('data-error-main-heading');
    expect(statusCode).toHaveAttribute('data-e2e', 'status-code');
    expect(statusCode).toHaveAttribute('data-error-main-status');
    expect(screen.getByText(messaging.message)).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(main).toHaveTextContent(
      'Alternatively, visit the BBC News homepage.',
    );
    expect(
      screen.getByRole('link', { name: messaging.callToActionLinkText }),
    ).toHaveAttribute('href', messaging.callToActionLinkUrl);
  });

  it.each(['arabic', 'persian', 'pashto', 'urdu', 'dari'] as const)(
    'renders for the %s service',
    service => {
      render(<ErrorMain {...messaging} />, { service });

      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
        messaging.title,
      );
      expect(screen.getAllByRole('listitem')[0]).toHaveTextContent(
        messaging.solutions[0],
      );
    },
  );

  it('preserves the empty status code and action link on the offline page', () => {
    const { container } = render(
      <ErrorMain
        {...messaging}
        statusCode={null}
        callToActionLinkText=""
        callToActionLinkUrl=""
      />,
      { service: 'mundo' },
    );

    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(
      container.querySelector('[data-e2e="status-code"]'),
    ).toBeEmptyDOMElement();
    expect(container.querySelector('main a')).toHaveAttribute('href', '');
  });
});
