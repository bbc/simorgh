declare global {
  interface Window {
    expectedWarnings?: string[][];
  }
}

const suppressPropWarnings = (warnings: string[]) => {
  const { expectedWarnings } = window;
  window.expectedWarnings = Array.isArray(expectedWarnings)
    ? [...expectedWarnings, warnings]
    : [warnings];
};

export default suppressPropWarnings;
