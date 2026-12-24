import { render, screen } from '../../react-testing-library-with-providers';
import Link from '../Link';
import List from '.';

const trustProjectLink = { text: 'Trust Project', href: '/trust' };
const links = [
  <Link key="about" text="About" href="/about" />,
  <Link key="help" text="Help" href="/help" />,
  <Link key="contact" text="Contact" href="/contact" />,
];

describe('Footer List', () => {
  it.each([
    {
      elements: links,
      trustLink: undefined,
      rows: [
        'repeat(2, auto)',
        'repeat(1, auto)',
        'repeat(1, auto)',
        'repeat(1, auto)',
      ],
    },
    {
      elements: links,
      trustLink: trustProjectLink,
      rows: [
        'repeat(3, auto)',
        'repeat(2, auto)',
        'repeat(2, auto)',
        'repeat(2, auto)',
      ],
    },
    {
      elements: [],
      trustLink: undefined,
      rows: ['none', 'none', 'none', 'none'],
    },
  ])(
    'sets the responsive row templates to $rows',
    ({ elements, trustLink, rows }) => {
      render(<List elements={elements} trustProjectLink={trustLink} />);

      const { style } = screen.getByRole('list');

      expect([
        style.getPropertyValue('--footer-list-rows-2'),
        style.getPropertyValue('--footer-list-rows-3'),
        style.getPropertyValue('--footer-list-rows-4'),
        style.getPropertyValue('--footer-list-rows-5'),
      ]).toEqual(rows);
    },
  );
});
