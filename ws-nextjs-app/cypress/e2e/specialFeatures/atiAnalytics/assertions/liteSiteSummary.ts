import SERVICES_WITH_LITE_SWITCH from '#app/components/LiteSwitch/config';
import { COMPONENTS, interceptATIAnalyticsBeacons } from '../helpers';
import { assertATIComponentClickEvent } from '.';
import type { AtiAssertionFnProps } from './type';

const { LITE_SITE_SUMMARY, LITE_SITE_SWITCH_TO_CANONICAL } = COMPONENTS;

export default ({
  pageIdentifier,
  path,
  applicationType,
  siteId,
  service,
}: AtiAssertionFnProps) => {
  const isSwitchToCanonical = SERVICES_WITH_LITE_SWITCH.includes(service);
  const component = isSwitchToCanonical
    ? LITE_SITE_SWITCH_TO_CANONICAL
    : LITE_SITE_SUMMARY;
  const containerSelector = isSwitchToCanonical
    ? 'a[data-e2e="switch-to-main-site"]'
    : '[data-e2e="to-main-site"]';
  const linkSelector = isSwitchToCanonical
    ? containerSelector
    : `${containerSelector} a`;
  const componentName = isSwitchToCanonical
    ? 'Lite Site Switch'
    : 'Lite Site Summary';

  it(`should send a click event for the ${componentName} component to main site link`, () => {
    interceptATIAnalyticsBeacons();
    cy.visit(path);

    cy.get(containerSelector).scrollIntoView({
      duration: 1000,
    });

    cy.get(linkSelector).first().click();

    assertATIComponentClickEvent({
      component,
      pageIdentifier,
      applicationType,
      siteId,
    });
  });
};
