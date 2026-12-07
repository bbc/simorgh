import { COMPONENTS, interceptATIAnalyticsBeacons } from '../helpers';
import { assertATIComponentClickEvent } from '.';
import type { AtiAssertionFnProps } from './type';

const { LITE_SITE_SUMMARY, LITE_SITE_SWITCH_TO_CANONICAL } = COMPONENTS;

export const assertLiteSiteSummaryComponentToMainSiteClick = ({
  pageIdentifier,
  path,
  applicationType,
  siteId,
}) => {
  it(`should send a click event for the Lite Site Summary component to main site link`, () => {
    interceptATIAnalyticsBeacons();
    cy.visit(path);

    cy.get('[data-e2e="to-main-site"]').scrollIntoView({
      duration: 1000,
    });

    // Click on first item
    cy.get('[data-e2e="to-main-site"]').find('a').first().click();

    assertATIComponentClickEvent({
      component: LITE_SITE_SUMMARY,
      pageIdentifier,
      applicationType,
      siteId,
    });
  });
};

export const assertLiteSiteSwitchComponentToMainSiteClick = ({
  pageIdentifier,
  path,
  applicationType,
  siteId,
}) => {
  it(`should send a click event for the Lite Site Switch component to main site link`, () => {
    interceptATIAnalyticsBeacons();
    cy.visit(path);

    cy.get('a[data-e2e="to-main-site"]').scrollIntoView({
      duration: 1000,
    });

    cy.get('a[data-e2e="to-main-site"]').first().click();

    assertATIComponentClickEvent({
      component: LITE_SITE_SWITCH_TO_CANONICAL,
      pageIdentifier,
      applicationType,
      siteId,
    });
  });
};

export const assertLiteSiteToMainSiteClick = (props: AtiAssertionFnProps) => {
  if (['afrique', 'urdu'].includes(props.service)) {
    assertLiteSiteSwitchComponentToMainSiteClick(props);
  } else {
    assertLiteSiteSummaryComponentToMainSiteClick(props);
  }
};
