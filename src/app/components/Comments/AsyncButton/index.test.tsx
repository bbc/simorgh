import { ComponentProps } from 'react';
import userEvent from '@testing-library/user-event';
import {
  render,
  screen,
} from '#app/components/react-testing-library-with-providers';
import translations from '../translations';
import AsyncButton from '.';

const renderAsyncButton = (
  props: Partial<ComponentProps<typeof AsyncButton>> = {},
) => {
  const onClick = jest.fn();

  render(
    <AsyncButton
      id="load-more"
      label="Load more"
      icon={<span data-testid="icon" />}
      isLoading={false}
      onClick={onClick}
      {...props}
    />,
  );

  return { onClick };
};

describe('AsyncButton', () => {
  it('calls onClick when pressed', async () => {
    const { onClick } = renderAsyncButton();

    await userEvent.click(screen.getByRole('button', { name: 'Load more' }));

    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('icon')).toBeInTheDocument();
  });

  it('uses the aria label as the accessible name when one is provided', () => {
    renderAsyncButton({ ariaLabel: 'Load more comments' });

    expect(
      screen.getByRole('button', { name: 'Load more comments' }),
    ).toBeInTheDocument();
  });

  it('ignores presses and swaps the icon for a spinner while loading', async () => {
    const { onClick } = renderAsyncButton({ isLoading: true });
    const button = screen.getByRole('button', { name: 'Load more' });

    await userEvent.click(button);

    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(onClick).not.toHaveBeenCalled();
    expect(screen.queryByTestId('icon')).not.toBeInTheDocument();
  });

  it('is disabled when requested', () => {
    renderAsyncButton({ isDisabled: true });

    expect(screen.getByRole('button', { name: 'Load more' })).toBeDisabled();
  });

  it('stays focusable while loading even if it is also disabled', () => {
    renderAsyncButton({ isLoading: true, isDisabled: true });

    expect(screen.getByRole('button', { name: 'Load more' })).toBeEnabled();
  });

  it('warns when a loading request is slow', () => {
    renderAsyncButton({ isLoading: true, isSlow: true });

    expect(
      screen.getByText(translations.slowRequestWarning),
    ).toBeInTheDocument();
  });

  it('does not warn about a slow request that has finished', () => {
    renderAsyncButton({ isLoading: false, isSlow: true });

    expect(
      screen.queryByText(translations.slowRequestWarning),
    ).not.toBeInTheDocument();
  });

  it('shows the error with a prompt to try again', () => {
    renderAsyncButton({ errorTitle: 'There was a problem' });

    expect(screen.getByText('There was a problem')).toBeInTheDocument();
    expect(screen.getByText(translations.tryAgain)).toBeInTheDocument();
  });

  it('does not show an error by default', () => {
    renderAsyncButton();

    expect(screen.queryByText(translations.tryAgain)).not.toBeInTheDocument();
  });
});
