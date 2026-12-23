import type { ComponentType } from 'react';
import Link from '.';
import readme from './README.md';
import metadata from './metadata.json';

export default {
  title: 'Components/RadioSchedule/Link',
  component: Link,
  parameters: { docs: { readme }, metadata },
  args: { href: '#radio-schedule', children: 'Listen to the programme' },
};

export const Default = {
  decorators: [
    (Story: ComponentType) => (
      <div style={{ position: 'relative' }}>
        <Story />
      </div>
    ),
  ],
};
