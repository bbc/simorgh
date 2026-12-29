import {
  act,
  render,
  screen,
} from '#app/components/react-testing-library-with-providers';
import mockMatchMedia from '#testHelpers/mockMatchMedia';
import * as AndroidDetectionModule from '#hooks/useAdroidDetection';
import ErrorSummaryBox from './ErrorSummaryBox';
import InvalidMessageBox from './InvalidMessageBox';
import * as FormContextModule from '../FormContext';
import { InvalidMessageCodes } from '../types';

jest.mock('next/router', () => ({
  useRouter: () => ({ query: { id: 'u1234' } }),
}));

jest.mock('#hooks/useAdroidDetection', () => {
  return {
    __esModule: true,
    default: jest.fn().mockReturnValue(false),
  };
});

jest.mock('#app/hooks/useOptimizelyVariation', () => ({
  __esModule: true,
  ...jest.requireActual('#app/hooks/useOptimizelyVariation'),
  default: jest.fn(),
}));

jest.mock('../FormContext', () => {
  const originalModule = jest.requireActual('../FormContext');
  return {
    __esModule: true,
    ...originalModule,
  };
});

const labelMap = {
  txt49018765: 'Nombre',
  txt49018835: 'Dirección de email (Obligatorio)',
  txt49019016: 'Comentario (Obligatorio)',
  upl130087996: 'Attach your file (optional)',
  chk49021805:
    'Estoy dispuesto/a a que la BBC me contacte en referencia a este comentario.',
} as Record<string, string>;

describe('ErrorSummaryBox', () => {
  it('renders the error symbol as a decorative recolourable mask', async () => {
    const { container } = await act(() =>
      render(
        <InvalidMessageBox
          id="error"
          messageCode={InvalidMessageCodes.FieldRequired}
        />,
      ),
    );
    const icon = container.querySelector('.external-svg');

    expect(icon).toHaveClass('mask', 'errorIcon');
    expect(icon).toHaveAttribute('aria-hidden', 'true');
    expect(icon).toHaveStyle({
      '--icon-source': `url("${process.env.SIMORGH_PUBLIC_STATIC_ASSETS_ORIGIN}${process.env.SIMORGH_PUBLIC_STATIC_ASSETS_PATH}images/icons/error.svg")`,
    });
  });
  beforeEach(() => {
    jest.restoreAllMocks();

    mockMatchMedia();
  });

  it('should render an unordered list for multiple validation errors', async () => {
    jest
      .spyOn(FormContextModule, 'useFormContext')
      // @ts-expect-error - partial state values
      .mockImplementationOnce(() => ({
        validationErrors: [
          {
            id: 'txt49018765',
            messageCode: InvalidMessageCodes.FieldRequired,
          },
          {
            id: 'txt49018835',
            messageCode: InvalidMessageCodes.FieldRequired,
          },
          {
            id: 'txt49019016',
            messageCode: InvalidMessageCodes.FieldRequired,
          },
        ],
      }));
    const { container } = await act(() => {
      return render(<ErrorSummaryBox labelMap={labelMap} />);
    });

    const unorderedList = container.querySelector('ul');
    const listItem = container.querySelectorAll('li'); // fix for multiples

    expect(unorderedList).toBeInTheDocument();
    expect(listItem.length).toEqual(3);
  });

  it('should render a span not a list for a single validation error', async () => {
    jest
      .spyOn(FormContextModule, 'useFormContext')
      // @ts-expect-error - partial state values
      .mockImplementationOnce(() => ({
        validationErrors: [
          {
            id: 'txt49018765',
            messageCode: InvalidMessageCodes.FieldRequired,
          },
        ],
      }));
    const { container } = await act(() => {
      return render(<ErrorSummaryBox labelMap={labelMap} />);
    });

    const unorderedList = container.querySelector('ul[role=list]');
    const name = container.querySelector('span>a[href="#txt49018765"'); // add check for nombre

    expect(unorderedList).not.toBeInTheDocument();
    expect(name).toBeInTheDocument();
    expect(name?.parentElement).toHaveClass('singleItem');
  });

  it('applies the arrow and summary styles only when needed', () => {
    const { container, rerender } = render(
      <InvalidMessageBox
        id="error"
        messageCode={InvalidMessageCodes.FieldRequired}
      />,
    );

    expect(container.querySelector('.errorArrow')).toBeInTheDocument();
    expect(container.querySelector('.errorMessageBox')).not.toHaveClass(
      'hasArrowStyle',
    );
    expect(container.querySelector('.errorMessageBox')).not.toHaveClass(
      'focusIndicatorErrorSummary',
    );

    rerender(
      <InvalidMessageBox
        id="error"
        messageCode={InvalidMessageCodes.ErrorSummary}
        hasArrowStyle={false}
        isErrorSummary
      />,
    );

    expect(container.querySelector('.errorArrow')).not.toBeInTheDocument();
    expect(container.querySelector('.errorMessageBox')).toHaveClass(
      'hasArrowStyle',
      'focusIndicatorErrorSummary',
    );
    expect(container.querySelector('.errorMessageBox')).toHaveAttribute(
      'tabindex',
      '-1',
    );
  });

  it('should render links with href to input id and label name', async () => {
    jest
      .spyOn(FormContextModule, 'useFormContext')
      // @ts-expect-error - partial state values
      .mockImplementationOnce(() => ({
        validationErrors: [
          {
            id: 'txt49018765',
            messageCode: InvalidMessageCodes.FieldRequired,
          },
        ],
      }));
    const { container } = await act(() => {
      return render(<ErrorSummaryBox labelMap={labelMap} />);
    });

    const inputWithError = container.querySelector('a[href="#txt49018765"]');
    expect(inputWithError).toBeInTheDocument();
    expect(inputWithError?.textContent).toEqual(`Nombre`);
  });

  it('should render NO links for Android devices', async () => {
    jest.spyOn(AndroidDetectionModule, 'default').mockReturnValueOnce(true);
    jest
      .spyOn(FormContextModule, 'useFormContext')
      // @ts-expect-error - partial state values
      .mockImplementationOnce(() => ({
        validationErrors: [
          {
            id: 'txt49018765',
            messageCode: InvalidMessageCodes.FieldRequired,
          },
        ],
      }));
    await act(() => {
      return render(<ErrorSummaryBox labelMap={labelMap} />);
    });

    const inputWithError = screen.getByText(labelMap.txt49018765);
    expect(inputWithError).toBeInTheDocument();
    expect(inputWithError.closest('a')).toBeNull();
  });

  it('should prefix fileUpload href so that focus is taken to Upload button label', async () => {
    jest
      .spyOn(FormContextModule, 'useFormContext')
      // @ts-expect-error - partial state values
      .mockImplementationOnce(() => ({
        validationErrors: [
          {
            id: 'upl130087996',
            messageCode: null,
          },
        ],
      }));
    const { container } = await act(() => {
      return render(<ErrorSummaryBox labelMap={labelMap} />);
    });

    const inputWithError = container.querySelector(
      'a[href="#label-upl130087996"]',
    );
    expect(inputWithError).toBeInTheDocument();
    expect(inputWithError?.textContent).toEqual(`Attach your file (optional)`);
  });
});
