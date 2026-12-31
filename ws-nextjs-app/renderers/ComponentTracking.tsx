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

type TrackingScriptsProps = {
  isOperaProxyFn: () => boolean;
  addProcessClientDeviceAndSendStaticBeaconToWindowFn: () => void;
  viewTrackingFn: () => void;
  clickTrackingFn: () => void;
  options: Pick<
    Props,
    'enableStaticClickTrackingOnOperaMiniOnly' | 'trackComponentViews'
  >;
};

// eslint-disable-next-line func-names
const onWindowLoad = function (
  enableStaticClickTrackingOnOperaMiniOnly,
  trackComponentViews,
  isOperaProxyFn,
  addProcessClientDeviceAndSendStaticBeaconToWindowFn,
  viewTrackingFn,
  clickTrackingFn,
) {
  // eslint-disable-next-line no-var
  var isComponentTrackingEnabled = true;
  // eslint-disable-next-line no-var
  var isStaticClickTrackingOnOperaMiniOnlyEnabled =
    enableStaticClickTrackingOnOperaMiniOnly;
  // eslint-disable-next-line no-var
  var isComponentViewTrackingEnabled = trackComponentViews;

  if (isStaticClickTrackingOnOperaMiniOnlyEnabled) {
    isComponentTrackingEnabled = isOperaProxyFn();
  }

  if (isComponentTrackingEnabled) {
    addProcessClientDeviceAndSendStaticBeaconToWindowFn();

    if (isComponentViewTrackingEnabled) {
      viewTrackingFn();
    }

    clickTrackingFn();
  }
};

const trackingScripts = ({
  isOperaProxyFn,
  addProcessClientDeviceAndSendStaticBeaconToWindowFn,
  viewTrackingFn,
  clickTrackingFn,
  options,
}: TrackingScriptsProps) => {
  // eslint-disable-next-line func-names
  window.addEventListener('load', function () {
    onWindowLoad(
      options.enableStaticClickTrackingOnOperaMiniOnly,
      options.trackComponentViews,
      isOperaProxyFn,
      addProcessClientDeviceAndSendStaticBeaconToWindowFn,
      viewTrackingFn,
      clickTrackingFn,
    );
  });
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
