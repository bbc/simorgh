import userEvent from '@testing-library/user-event';
import { screen } from '#app/components/react-testing-library-with-providers';
import { useComments } from '../context';
import renderWithComments from '../testHelpers';
import translations from '../translations';
import { RunRequestParams } from '../hooks/useRequestRunner';
import SortSelect from '.';

type SortRequestTriggerProps = {
  request: RunRequestParams<unknown>['request'];
};

const SortRequestTrigger = ({ request }: SortRequestTriggerProps) => {
  const { run } = useComments();

  return (
    <button
      type="button"
      onClick={() =>
        run({ type: 'sortedComments', request, onSuccess: jest.fn() })
      }
    >
      Start sorting
    </button>
  );
};

const getSelect = () =>
  screen.getByRole('combobox', { name: translations.sortLabel });

describe('SortSelect', () => {
  it('offers each way of sorting the comments with the current one selected', () => {
    renderWithComments(
      <SortSelect sortOrder="HighestRated" onSortChange={jest.fn()} />,
    );

    expect(getSelect()).toHaveValue('HighestRated');
    expect(
      screen.getAllByRole('option').map(({ textContent }) => textContent),
    ).toEqual(['Latest', 'Oldest', 'Highest Rated', 'Most Replied']);
    expect(
      screen.getByRole('option', {
        name: translations.sortOptionLabel('Highest Rated'),
      }),
    ).toBeInTheDocument();
  });

  it('asks for the comments to be sorted in the order that was chosen', async () => {
    const onSortChange = jest.fn().mockResolvedValue(true);
    renderWithComments(
      <SortSelect sortOrder="NewestFirst" onSortChange={onSortChange} />,
    );

    await userEvent.selectOptions(getSelect(), 'OldestFirst');

    expect(onSortChange).toHaveBeenCalledTimes(1);
    expect(onSortChange).toHaveBeenCalledWith('OldestFirst');
  });

  it('shows the chosen order while the comments are loading', async () => {
    const onSortChange = jest.fn().mockReturnValue(new Promise(jest.fn()));
    renderWithComments(
      <SortSelect sortOrder="NewestFirst" onSortChange={onSortChange} />,
    );

    await userEvent.selectOptions(getSelect(), 'MostRepliesFirst');

    expect(getSelect()).toHaveValue('MostRepliesFirst');
  });

  it('cannot be changed while the comments are being sorted', async () => {
    renderWithComments(
      <>
        <SortSelect sortOrder="NewestFirst" onSortChange={jest.fn()} />
        <SortRequestTrigger request={() => new Promise(jest.fn())} />
      </>,
    );
    expect(getSelect()).toBeEnabled();

    await userEvent.click(
      screen.getByRole('button', { name: 'Start sorting' }),
    );

    expect(getSelect()).toBeDisabled();
  });

  it('shows a message and lets the reader try again when sorting fails', async () => {
    renderWithComments(
      <>
        <SortSelect sortOrder="NewestFirst" onSortChange={jest.fn()} />
        <SortRequestTrigger
          request={() => Promise.reject(new Error('Network failure'))}
        />
      </>,
    );

    await userEvent.click(
      screen.getByRole('button', { name: 'Start sorting' }),
    );

    expect(
      await screen.findByText(translations.loadingCommentsError),
    ).toBeInTheDocument();
    expect(screen.getByText(translations.tryAgain)).toBeInTheDocument();
    expect(getSelect()).toBeEnabled();
  });
});
