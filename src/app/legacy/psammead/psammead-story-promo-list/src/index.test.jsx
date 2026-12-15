import { screen } from '@testing-library/react';

import StoryPromo, {
  Headline,
  Summary,
} from '#psammead/psammead-story-promo/src';
import { render } from '../../../../components/react-testing-library-with-providers';
import { StoryPromoLi, StoryPromoLiBase, StoryPromoUl } from './index';

const Image = <img src="https://foobar.com/image.png" alt="Alt text" />;

const Info = (
  <>
    <Headline promoType="regular" promoHasImage>
      The headline of the promo
    </Headline>
    <Summary promoType="regular" promoHasImage>
      The summary of the promo
    </Summary>
    <time>12 March 2019</time>
  </>
);

describe('StoryPromo list', () => {
  it('should render correctly', () => {
    render(
      <StoryPromoUl role="list">
        <StoryPromoLi border>
          <StoryPromo image={Image} info={Info} />
        </StoryPromoLi>
      </StoryPromoUl>,
    );
    expect(screen.getByText('The headline of the promo')).toBeInTheDocument();
    expect(screen.getByRole('list')).toBeInTheDocument();
  });

  it('should render correctly without border', () => {
    render(
      <StoryPromoUl role="list">
        <StoryPromoLi border={false}>
          <StoryPromo image={Image} info={Info} />
        </StoryPromoLi>
      </StoryPromoUl>,
    );
    expect(screen.getByText('The headline of the promo')).toBeInTheDocument();
  });
});

describe('StoryPromo list base', () => {
  it('should render correctly', () => {
    render(
      <StoryPromoUl role="list">
        <StoryPromoLiBase border role="listitem">
          <StoryPromo image={Image} info={Info} />
        </StoryPromoLiBase>
      </StoryPromoUl>,
    );
    expect(screen.getByText('The headline of the promo')).toBeInTheDocument();
  });

  it('should render correctly without border', () => {
    render(
      <StoryPromoUl role="list">
        <StoryPromoLiBase border={false} role="listitem">
          <StoryPromo image={Image} info={Info} />
        </StoryPromoLiBase>
      </StoryPromoUl>,
    );
    expect(screen.getByText('The headline of the promo')).toBeInTheDocument();
  });
});
