import React from 'react';
import {
  render,
  screen,
} from '#app/components/react-testing-library-with-providers';
import HourlyReport from './index';
import { WeatherReport } from '../types';

const mockReport: WeatherReport = {
  enhancedWeatherDescription: 'Sunny and warm',
  extendedWeatherType: 1,
  feelsLikeTemperatureC: 25,
  feelsLikeTemperatureF: 77,
  gustSpeedKph: 20,
  gustSpeedMph: 12,
  humidity: 60,
  localDate: '2025-07-15',
  precipitationProbabilityInPercent: 10,
  precipitationProbabilityText: 'Low chance of precipitation',
  pressure: 1020,
  temperatureC: 22,
  temperatureF: 72,
  timeslot: '12',
  timeslotLength: 1,
  visibility: 'Good',
  weatherType: 1,
  weatherTypeText: 'Sunny',
  windDescription: 'Light winds from the west',
  windDirection: 'W',
  windDirectionAbbreviation: 'W',
  windDirectionFull: 'Westerly',
  windSpeedKph: 15,
  windSpeedMph: 9,
};

describe('HourlyReport', () => {
  it('renders the time slot formatted as HH:00', () => {
    render(<HourlyReport report={mockReport} />);
    expect(screen.getByText('12:00')).toHaveAttribute(
      'datetime',
      '2025-07-15T12:00',
    );
  });

  it('renders the weather type text', () => {
    render(<HourlyReport report={mockReport} />);
    expect(screen.getByText('Sunny')).toBeInTheDocument();
  });

  it('uses the icon variant intended for light forecast backgrounds', () => {
    const { container } = render(
      <HourlyReport
        report={{ ...mockReport, weatherType: 7, weatherTypeText: 'Cloudy' }}
      />,
    );
    expect(container.querySelector('img')).toHaveAttribute(
      'src',
      expect.stringContaining('/7-light.svg'),
    );
  });

  it('renders the temperature in Celsius', () => {
    render(<HourlyReport report={mockReport} />);
    expect(screen.getByText('22°C')).toBeInTheDocument();
  });

  it('renders the precipitation probability', () => {
    render(<HourlyReport report={mockReport} />);
    expect(screen.getByText('10%')).toBeInTheDocument();
  });

  it('renders wind speed with units', () => {
    render(<HourlyReport report={mockReport} />);
    expect(screen.getByText('15 km/h')).toBeInTheDocument();
  });

  it('does not render wind information when it is null', () => {
    const report = {
      ...mockReport,
      windDirectionAbbreviation: null,
      windSpeedKph: null,
    } as unknown as WeatherReport;
    render(<HourlyReport report={report} />);
    expect(screen.queryByText(/km\/h/)).not.toBeInTheDocument();
    expect(screen.queryByAltText('W')).not.toBeInTheDocument();
  });

  it('accepts HH:mm timeslots', () => {
    render(<HourlyReport report={{ ...mockReport, timeslot: '09:00' }} />);
    expect(screen.getByText('09:00')).toBeInTheDocument();
  });
});
