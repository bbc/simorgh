import isOperaProxy from '#app/lib/utilities/isOperaProxy';
import clickTracking from '#app/lib/analyticsUtils/staticATITracking/clickTracking';
import viewTracking from '#app/lib/analyticsUtils/staticATITracking/viewTracking';
import { addProcessClientDeviceAndSendStaticBeaconToWindow } from '#app/lib/analyticsUtils/staticATITracking/processClientDeviceAndSendStaticBeacon';
import addInlineScript from '#app/lib/utilities/addInlineScript';

type Props = {
  enableStaticClickTrackingOnOperaMiniOnly: boolean;
  trackComponentViews: boolean;
  nonce?: string;
};

type TrackingOptions = Pick<
  Props,
  'enableStaticClickTrackingOnOperaMiniOnly' | 'trackComponentViews'
>;

const trackingScripts = (
  isOperaProxyFn: () => boolean,
  addProcessClientDeviceAndSendStaticBeaconFn: () => void,
  viewTrackingFn: () => void,
  clickTrackingFn: () => void,
  options: TrackingOptions,
) => {
  function onWindowLoad() {
    const isComponentTrackingEnabled =
      !options.enableStaticClickTrackingOnOperaMiniOnly || isOperaProxyFn();

    if (!isComponentTrackingEnabled) return;

    addProcessClientDeviceAndSendStaticBeaconFn();

    if (options.trackComponentViews) {
      viewTrackingFn();
    }

    clickTrackingFn();
  }

  window.addEventListener('load', onWindowLoad);
};

/**
 * Component for injecting component tracking scripts into the page.
 *
 * @param {boolean} enableStaticClickTrackingOnOperaMiniOnly - Enables static click tracking only on Opera Mini browsers.
 *   If true, tracking will only occur on Opera Mini; otherwise, it will occur on all browsers.
 * @param {boolean} trackComponentViews - Enables tracking of component views.
 */
const ComponentTracking = ({
  enableStaticClickTrackingOnOperaMiniOnly,
  trackComponentViews,
  nonce,
}: Props) => {
  return addInlineScript({
    script: trackingScripts,
    parameters: [
      isOperaProxy,
      addProcessClientDeviceAndSendStaticBeaconToWindow,
      viewTracking,
      clickTracking,
      { enableStaticClickTrackingOnOperaMiniOnly, trackComponentViews },
    ],
    nonce,
  });
};

export default ComponentTracking;
