import React from 'react';
import Weather from './index';
import readme from './README.md';
import metadata from './metadata.json';

export default {
  title: 'Components/Weather',
  component: Weather,
  parameters: {
    docs: { readme },
    metadata,
  },
};

export const Default = () => (
  <Weather locationId="2653822" datetimeLocale="en-GB" />
);

export const LondonWeather = () => (
  <Weather locationId="2643743" datetimeLocale="en-GB" />
);

export const ParisWeather = () => (
  <Weather locationId="2988507" datetimeLocale="fr-FR" />
);

export const NairobiWeather = () => (
  <Weather locationId="184745" datetimeLocale="en-GB" />
);