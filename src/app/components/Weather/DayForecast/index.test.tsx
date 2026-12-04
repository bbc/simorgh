import React from 'react';
import userEvent from '@testing-library/user-event';
import {
  render,
  screen,
} from '#app/components/react-testing-library-with-providers';
import DayForecast from './index';
import { DayForecast as DayForecastType } from '../types';

const mockDayForecast: DayForecastType = {
  detailed: {
    issueDate: '2025-07-14T22:46:00+01:00',
    lastUpdated: '2025-07-15T11:03:03.456+01:00',
    reports: [
      {
        enhancedWeatherDescription: 'Sunny interval',
        extendedWeatherType: 1,
        feelsLikeTemperatureC: 22,
        feelsLikeTemperatureF: 72,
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
      },
      {
        enhancedWeatherDescription: 'Cloudy',
        extendedWeatherType: 3,
        feelsLikeTemperatureC: 20,
        feelsLikeTemperatureF: 68,
        gustSpeedKph: 18,
        gustSpeedMph: 11,
        humidity: 65,
        localDate: '2025-07-15',
        precipitationProbabilityInPercent: 20,
        precipitationProbabilityText: 'Low chance of precipitation',
        pressure: 1018,
        temperatureC: 20,
        temperatureF: 68,
        timeslot: '13',
        timeslotLength: 1,
        visibility: 'Moderate',
        weatherType: 3,
        weatherTypeText: 'Cloudy',
        windDescription: 'Gentle breeze from the east',
        windDirection: 'E',
        windDirectionAbbreviation: 'E',
        windDirectionFull: 'Easterly',
        windSpeedKph: 10,
        windSpeedMph: 6,
      },
    ],
  },
  summary: {
    issueDate: '2025-07-14T22:46:00+01:00',
    lastUpdated: '2025-07-15T11:03:03.456+01:00',
    report: {
      enhancedWeatherDescription: 'Sunny intervals',
      gustSpeedKph: 22,
      gustSpeedMph: 14,
      localDate: '2025-07-15',
      maxTempC: 22,
      maxTempF: 72,
      minTempC: 16,
      minTempF: 61,
      precipitationProbabilityInPercent: 10,
      precipitationProbabilityText: 'Low chance of precipitation',
      sunrise: '05:13',
      sunset: '21:24',
      weatherType: 1,
      weatherTypeText: 'Sunny intervals',
      windDescription: 'Light winds from the west',
      windDirection: 'W',
      windDirectionAbbreviation: 'W',
      windDirectionFull: 'Westerly',
      windSpeedKph: 15,
      windSpeedMph: 9,
    },
  },
};

describe('DayForecast', () => {
  it('uses the existing fog icon for the broker fog code 35', () => {
    const forecast = {
      ...mockDayForecast,
      summary: {
        ...mockDayForecast.summary,
        report: {
          ...mockDayForecast.summary.report,
          weatherType: 35,
          weatherTypeText: 'Fog',
        },
      },
    };
    const { container } = render(
      <DayForecast forecast={forecast} onSelect={jest.fn()} />,
    );
    expect(container.querySelector('img')).toHaveAttribute(
      'src',
      expect.stringContaining('/6-light.svg'),
    );
    expect(screen.getByRole('button')).toHaveTextContent('Fog');
  });

  it('shows text instead of requesting a missing icon for an unknown weather code', () => {
    const forecast = {
      ...mockDayForecast,
      summary: {
        ...mockDayForecast.summary,
        report: {
          ...mockDayForecast.summary.report,
          weatherType: 99,
          weatherTypeText: 'New condition',
        },
      },
    };
    const { container } = render(
      <DayForecast forecast={forecast} onSelect={jest.fn()} />,
    );
    expect(screen.getByText('New condition')).toBeVisible();
    expect(container.querySelector('img[src*="/99"]')).not.toBeInTheDocument();
  });

  it('renders high and low temperatures and the weather description', () => {
    render(<DayForecast forecast={mockDayForecast} onSelect={jest.fn()} />);
    expect(screen.getByText('22°C')).toBeVisible();
    expect(screen.getByText('16°C')).toBeVisible();
    expect(screen.getByRole('button')).toHaveAccessibleName(
      expect.stringContaining('Sunny intervals'),
    );
  });

  it('formats the forecast local date regardless of the browser timezone', () => {
    const forecast = {
      ...mockDayForecast,
      summary: {
        ...mockDayForecast.summary,
        report: { ...mockDayForecast.summary.report, localDate: '2025-07-15' },
      },
    };
    render(
      <DayForecast
        forecast={forecast}
        datetimeLocale="en-GB"
        onSelect={jest.fn()}
      />,
    );
    expect(screen.getByLabelText('Tuesday 15 July')).toHaveAttribute(
      'datetime',
      '2025-07-15',
    );
  });

  it('exposes an unselected day as a native button', () => {
    render(<DayForecast forecast={mockDayForecast} onSelect={jest.fn()} />);
    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('aria-pressed', 'false');
    expect(button).toHaveAttribute('type', 'button');
    expect(screen.queryByText('12:00')).not.toBeInTheDocument();
  });

  it('links the selected button to the shared hourly panel', () => {
    render(
      <DayForecast
        forecast={mockDayForecast}
        selected
        detailsId="forecast-details"
        onSelect={jest.fn()}
      />,
    );
    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(button).toHaveAttribute('aria-controls', 'forecast-details');
    expect(screen.getByText('Sunny intervals')).toBeVisible();
  });

  it('selects a day using the keyboard', async () => {
    const onSelect = jest.fn();
    render(<DayForecast forecast={mockDayForecast} onSelect={onSelect} />);
    screen.getByRole('button').focus();
    await userEvent.keyboard('{Enter}');
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it('renders a valid 0% chance of rain without a stray 0', () => {
    const forecast = {
      ...mockDayForecast,
      summary: {
        ...mockDayForecast.summary,
        report: {
          ...mockDayForecast.summary.report,
          precipitationProbabilityInPercent: 0,
        },
      },
    };
    render(<DayForecast forecast={forecast} onSelect={jest.fn()} />);
    expect(screen.getByText('0%')).toBeVisible();
  });
});
