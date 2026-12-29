import { render, screen } from '../../react-testing-library-with-providers';
import MPU from '.';

const toggles = {
  ads: {
    enabled: true,
  },
};

describe('MPU', () => {
  it('should render without gel margins at all breakpoints and gel padding at smaller breakpoints', async () => {
    const { container } = render(<MPU />, {
      toggles,
      showAdsBasedOnLocation: true,
    });

    expect(container).toMatchSnapshot();
  });

  it('preserves the caller class alongside the MPU styles', () => {
    render(<MPU className="custom-ad" />, {
      toggles,
      showAdsBasedOnLocation: true,
    });

    expect(screen.getByLabelText('Advertisement 2')).toHaveClass(
      'mpu',
      'custom-ad',
    );
  });
});
