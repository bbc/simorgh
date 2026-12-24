import SubmitButtonComponent from '.';

export default {
  title: 'Components/FormFields',
  Component: SubmitButtonComponent,
  globals: {
    service: { service: 'pidgin', variant: 'default' },
  },
};

export const SubmitButton = () => <SubmitButtonComponent />;
