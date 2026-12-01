const SCROLL_POSITIONS = ['25%', '50%', '75%', '100%'];
const SCROLL_DURATION_MS = 500;
// Longer than the 1 second viewability dwell time so view events can fire.
const DWELL_TIME_MS = 1200;

export default () =>
  SCROLL_POSITIONS.forEach(position => {
    cy.scrollTo(0, position, {
      duration: SCROLL_DURATION_MS,
      ensureScrollable: false,
    });
    // eslint-disable-next-line cypress/no-unnecessary-waiting
    cy.wait(DWELL_TIME_MS);
  });
