const NETWORK_SETTLE_TIME_MS = 2500;

// Lite pages load analytics and other resources after the initial document.
// eslint-disable-next-line cypress/no-unnecessary-waiting
export default () => cy.wait(NETWORK_SETTLE_TIME_MS);
