import userEvent from '@testing-library/user-event';
import { screen } from '#app/components/react-testing-library-with-providers';
import { SECTION_HEADING_ID } from '../ids';
import renderWithComments from '../testHelpers';
import translations from '../translations';
import BackToTop from '.';

describe('BackToTop', () => {
  it('scrolls to the comments heading and moves focus to it', async () => {
    renderWithComments(
      <>
        <h2 id={SECTION_HEADING_ID} tabIndex={-1}>
          {translations.heading}
        </h2>
        <BackToTop />
      </>,
    );
    const heading = screen.getByRole('heading', { name: translations.heading });
    const scrollIntoView = jest.fn();
    heading.scrollIntoView = scrollIntoView;

    await userEvent.click(
      screen.getByRole('button', { name: translations.backToTop }),
    );

    expect(scrollIntoView).toHaveBeenCalledWith({ block: 'start' });
    expect(heading).toHaveFocus();
  });
});
