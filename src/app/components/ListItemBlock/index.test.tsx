import userEvent from '@testing-library/user-event';
import { render, screen } from '../react-testing-library-with-providers';
import ListItemBlock from '.';
import {
  fragmentBlock,
  paragraphBlock,
  urlLinkBlock,
} from '../TextBlock/fixtures';

const blocks = [
  paragraphBlock('paragraph', [
    fragmentBlock('Read the '),
    urlLinkBlock('full story', '/news'),
  ]),
];

describe('ListItemBlock', () => {
  it.each(['news', 'arabic'] as const)(
    'renders the paragraph content in a list item for %s',
    service => {
      render(<ListItemBlock blocks={blocks} />, { service });

      const listItem = screen.getByRole('listitem');
      expect(listItem).toHaveTextContent('Read the full story');
      expect(listItem.querySelector('p')).toBeNull();
      expect(listItem).toContainElement(
        screen.getByRole('link', { name: 'full story' }),
      );
    },
  );

  it('passes the click handler to its links', async () => {
    const onClick = jest.fn(event => event.preventDefault());
    render(<ListItemBlock blocks={blocks} onClick={onClick} />);

    await userEvent.click(screen.getByRole('link', { name: 'full story' }));

    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
