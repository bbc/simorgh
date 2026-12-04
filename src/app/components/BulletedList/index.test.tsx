import { render, screen } from '../react-testing-library-with-providers';
import { BulletedList, BulletedListItem } from './index';

describe('BulletedList', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render list with a proper role', () => {
    render(
      <BulletedList>
        <BulletedListItem>First item on the list</BulletedListItem>
      </BulletedList>,
    );
    const listEl = screen.getByRole('list');
    expect(listEl).toBeInTheDocument();
  });

  it('should render list items with proper roles', () => {
    const { getByText } = render(
      <BulletedList>
        <BulletedListItem>First item on the list</BulletedListItem>
      </BulletedList>,
    );
    const listItemEl = getByText('First item on the list');
    expect(listItemEl.getAttribute('role')).toBe('listitem');
  });

  it('should show round bullets by default', () => {
    render(
      <BulletedList>
        <BulletedListItem>First item on the list</BulletedListItem>
      </BulletedList>,
    );
    expect(screen.getByRole('list')).toHaveClass(
      'showBulletPoints',
      'roundBulletPoints',
    );
  });

  it('should apply round bullet classes for the round shape', () => {
    render(
      <BulletedList bulletPointShape="round">
        <BulletedListItem>First item on the list</BulletedListItem>
      </BulletedList>,
    );
    expect(screen.getByRole('list')).toHaveClass(
      'showBulletPoints',
      'roundBulletPoints',
    );
  });

  it('should show square bullets without the round class', () => {
    render(
      <BulletedList bulletPointShape="square">
        <BulletedListItem>First item on the list</BulletedListItem>
      </BulletedList>,
    );
    const listEl = screen.getByRole('list');
    expect(listEl).toHaveClass('showBulletPoints');
    expect(listEl).not.toHaveClass('roundBulletPoints');
  });

  it('should not apply bullet classes when bullets are hidden', () => {
    render(
      <BulletedList bulletPointShape="hidden">
        <BulletedListItem>First item on the list</BulletedListItem>
      </BulletedList>,
    );
    const listEl = screen.getByRole('list');
    expect(listEl).not.toHaveClass('showBulletPoints');
    expect(listEl).not.toHaveClass('roundBulletPoints');
  });

  it('should default the bullet point colour to SHADOW', () => {
    render(
      <BulletedList>
        <BulletedListItem>First item on the list</BulletedListItem>
      </BulletedList>,
    );
    expect(
      screen.getByRole('list').style.getPropertyValue('--bullet-point-colour'),
    ).toBe('#3F3F42');
  });

  it('should set the bullet point colour custom property from the prop', () => {
    render(
      <BulletedList bulletPointColour="#FFFFFF">
        <BulletedListItem>First item on the list</BulletedListItem>
      </BulletedList>,
    );
    expect(
      screen.getByRole('list').style.getPropertyValue('--bullet-point-colour'),
    ).toBe('#FFFFFF');
  });

  it('should not set the bullet point colour when bullet points are hidden', () => {
    render(
      <BulletedList bulletPointShape="hidden" bulletPointColour="#FFFFFF">
        <BulletedListItem>First item on the list</BulletedListItem>
      </BulletedList>,
    );
    expect(screen.getByRole('list')).not.toHaveAttribute('style');
  });

  it('should combine consumer class names with its own', () => {
    render(
      <BulletedList className="consumerList">
        <BulletedListItem className="consumerListItem">
          First item on the list
        </BulletedListItem>
      </BulletedList>,
    );
    expect(screen.getByRole('list')).toHaveClass(
      'bulletedList',
      'consumerList',
    );
    expect(screen.getByRole('listitem')).toHaveClass(
      'bulletListItem',
      'consumerListItem',
    );
  });

  it('should render correctly from ltr', () => {
    render(
      <BulletedList>
        <BulletedListItem>First item on the list</BulletedListItem>
        <BulletedListItem>Second item on the list</BulletedListItem>
        <BulletedListItem>Final list item</BulletedListItem>
      </BulletedList>,
    );

    const items = screen.getAllByRole('listitem');

    expect(items).toHaveLength(3);
    expect(items[0]).toHaveTextContent('First item on the list');
    expect(items[1]).toHaveTextContent('Second item on the list');
    expect(items[2]).toHaveTextContent('Final list item');
  });

  it('should render correctly from rtl', () => {
    render(
      <BulletedList>
        <BulletedListItem>العنصر الأول في القائمة</BulletedListItem>
        <BulletedListItem>البند الثاني في القائمة</BulletedListItem>
        <BulletedListItem>عنصر القائمة النهائية</BulletedListItem>
      </BulletedList>,
      { service: 'arabic' },
    );

    const items = screen.getAllByRole('listitem');

    expect(items).toHaveLength(3);
    expect(items[0]).toHaveTextContent('العنصر الأول في القائمة');
    expect(items[1]).toHaveTextContent('البند الثاني في القائمة');
    expect(items[2]).toHaveTextContent('عنصر القائمة النهائية');
  });
});
