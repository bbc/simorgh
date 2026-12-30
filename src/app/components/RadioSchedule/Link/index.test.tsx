import { createRef } from 'react';
import {
  render,
  screen,
} from '#app/components/react-testing-library-with-providers';
import Link from '.';

it('preserves the link destination, consumer class and ref', () => {
  const ref = createRef<HTMLAnchorElement>();
  render(
    <Link href="/news" className="consumer" ref={ref}>
      Listen
    </Link>,
  );

  const link = screen.getByRole('link', { name: 'Listen' });
  expect(link).toHaveAttribute('href', '/news');
  expect(link).toHaveClass('link', 'consumer');
  expect(ref.current).toBe(link);
});

it('supports a custom link component and its destination prop', () => {
  const CustomLink = ({
    to,
    className,
  }: {
    to: string;
    className?: string;
  }) => (
    <a className={className} href={to}>
      Listen
    </a>
  );
  render(<Link as={CustomLink} to="/radio" className="consumer" />);

  expect(screen.getByRole('link', { name: 'Listen' })).toHaveAttribute(
    'href',
    '/radio',
  );
  expect(screen.getByRole('link')).toHaveClass('link', 'consumer');
});
