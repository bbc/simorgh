import { createRef } from 'react';
import {
  render,
  screen,
} from '#app/components/react-testing-library-with-providers';
import StoryPromoList, { StoryPromoListItem } from '.';

it('preserves list semantics, consumer classes and forwarded attributes', () => {
  const ref = createRef<HTMLUListElement>();
  render(
    <StoryPromoList className="consumer-list" ref={ref}>
      <StoryPromoListItem className="consumer-item" data-testid="promo">
        Story
      </StoryPromoListItem>
    </StoryPromoList>,
  );

  const list = screen.getByRole('list');
  expect(list).toHaveClass('list', 'consumer-list');
  expect(ref.current).toBe(list);
  expect(screen.getByRole('listitem')).toHaveClass('item', 'consumer-item');
  expect(screen.getByTestId('promo')).toHaveTextContent('Story');
});
