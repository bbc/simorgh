import userEvent from '@testing-library/user-event';
import * as viewTracking from '#hooks/useViewTracker';
import * as clickTracking from '#hooks/useClickTrackerHandler';
import { render, screen } from '../react-testing-library-with-providers';
import ListBlock from '.';
import {
  fragmentBlock,
  listItemBlock,
  urlLinkBlock,
} from '../TextBlock/fixtures';

jest.mock('#hooks/useViewTracker', () => ({
  __esModule: true,
  ...jest.requireActual('#hooks/useViewTracker'),
}));

jest.mock('#hooks/useClickTrackerHandler', () => ({
  __esModule: true,
  ...jest.requireActual('#hooks/useClickTrackerHandler'),
}));

const blocks = [
  listItemBlock('item-1', [fragmentBlock('First item')]),
  listItemBlock('item-2', [urlLinkBlock('Second item link', '/news')]),
];

const eventTrackingData = (blockGroupIndex: number) => ({
  componentName: `bullet${blockGroupIndex}`,
  format: 'CHD=bullet',
});

describe('ListBlock', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it.each(['news', 'arabic'] as const)(
    'renders a bulleted list for %s',
    service => {
      render(<ListBlock blocks={blocks} blockGroupIndex={1} />, { service });

      const items = screen.getAllByRole('listitem');
      expect(screen.getByRole('list')).toContainElement(items[0]);
      expect(items.map(item => item.textContent)).toEqual([
        'First item',
        'Second item link',
      ]);
    },
  );

  it('applies the consumer class to the wrapper and bullet options to the list', () => {
    render(
      <ListBlock
        blocks={blocks}
        className="consumer"
        bulletPointShape="square"
        bulletPointColour="#545658"
      />,
    );
    const list = screen.getByRole('list');

    expect(list.parentElement).toHaveClass('consumer');
    expect(list.style.getPropertyValue('--bullet-point-colour')).toBe(
      '#545658',
    );
  });

  it('calls the tracking hooks with the block group index', () => {
    const viewTrackerSpy = jest.spyOn(viewTracking, 'default');
    const clickTrackerSpy = jest.spyOn(clickTracking, 'default');
    render(<ListBlock blocks={blocks} blockGroupIndex={2} />);

    expect(viewTrackerSpy).toHaveBeenCalledWith(eventTrackingData(2));
    expect(clickTrackerSpy).toHaveBeenCalledWith(eventTrackingData(2));
  });

  it.each([
    ['listWithLink', 1],
    ['list', 0],
  ])(
    'tracks link clicks when the block group type is %s',
    async (blockGroupType, expectedClicks) => {
      const onClick = jest.fn(event => event.preventDefault());
      jest.spyOn(clickTracking, 'default').mockReturnValue({ onClick });
      render(
        <ListBlock
          blocks={blocks}
          blockGroupType={blockGroupType}
          blockGroupIndex={1}
        />,
      );

      await userEvent.click(
        screen.getByRole('link', { name: 'Second item link' }),
      );

      expect(onClick).toHaveBeenCalledTimes(expectedClicks);
    },
  );

  it('attaches the view tracker to lists with links', () => {
    const ref = jest.fn();
    jest.spyOn(viewTracking, 'default').mockReturnValue({ ref });
    render(<ListBlock blocks={blocks} blockGroupType="listWithLink" />);

    expect(ref).toHaveBeenCalledWith(screen.getByRole('list'));
  });

  it('does not attach the view tracker to other lists', () => {
    const ref = jest.fn();
    jest.spyOn(viewTracking, 'default').mockReturnValue({ ref });
    render(<ListBlock blocks={blocks} blockGroupType="list" />);

    expect(ref).not.toHaveBeenCalled();
  });
});
