import {
  render,
  screen,
  act,
} from '#app/components/react-testing-library-with-providers';
import SportBadge from '../index';

test('can render a badge for a urn identifier', async () => {
  await act(async () => {
    render(
      <SportBadge
        urn="urn:bbc:sportsdata:football:team:liverpool"
        alt="Liverpool FC"
        src="ichefImage"
        size={20}
      />,
    );
  });
  const element = screen.getByRole('img');

  expect(element).toBeInTheDocument();
  expect(element).toHaveAttribute('alt', 'Liverpool FC');
  expect(element).toHaveAttribute('data-testid', 'badge-img-liverpool');
});

test('can render a badge with an empty alt attribute', async () => {
  await act(async () => {
    render(
      <SportBadge
        urn="urn:bbc:sportsdata:football:team:liverpool"
        src="ichefImage"
        size={20}
      />,
    );
  });
  const element = screen.getByRole('presentation', { hidden: true }); // img role does not work here, most likely due to missing alt text

  expect(element).toHaveAttribute('alt', '');
});

test('does not render an image for an invalid src', async () => {
  await act(async () => {
    render(<SportBadge urn="invalid-id" src={null} size={20} />);
  });

  expect(screen.queryByRole('img')).not.toBeInTheDocument();
});

test('does not render an image where an urn is not provided and a placeholder fallback should not be rendered', async () => {
  await act(async () => {
    // @ts-expect-error Verify the runtime handles missing props.
    render(<SportBadge />);
  });

  expect(screen.queryByRole('img')).not.toBeInTheDocument();
});

test('sets aria-hidden to true when no alt text given to mitigate screen reader navigation bug', async () => {
  await act(async () => {
    render(
      <SportBadge
        urn="urn:bbc:sportsdata:football:team:liverpool"
        src="ichefImage"
        size={20}
      />,
    );
  });

  expect(screen.getByRole('presentation', { hidden: true })).toHaveAttribute(
    'aria-hidden',
    'true',
  );
});

test.each([
  [20, '1.25rem', '1.25rem', '1.6875rem'],
  [{ small: 40, medium: 44, large: 44 }, '2.5rem', '2.75rem', '2.75rem'],
  [{}, '1.25rem', '1.25rem', '1.6875rem'],
])('sets responsive badge sizes for %p', (size, small, medium, large) => {
  render(<SportBadge urn="team" src="image" size={size} />);

  const badge = screen.getByTestId('badge-container-team');
  expect(badge.style.getPropertyValue('--badge-size-small')).toBe(small);
  expect(badge.style.getPropertyValue('--badge-size-medium')).toBe(medium);
  expect(badge.style.getPropertyValue('--badge-size-large')).toBe(large);
});

test.each([
  [true, { small: 20, medium: 24, large: 24 }],
  [false, { small: 40, medium: 44, large: 44 }],
])('exposes the concise state for badge size fallbacks', (concise, size) => {
  render(
    <SportBadge urn="team" src="image" size={size} isConciseView={concise} />,
  );
  expect(screen.getByTestId('badge-container-team')).toHaveAttribute(
    'data-concise',
    String(concise),
  );
});
