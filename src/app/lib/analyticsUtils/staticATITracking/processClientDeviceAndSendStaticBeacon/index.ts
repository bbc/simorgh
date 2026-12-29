/* istanbul ignore next */
export const addProcessClientDeviceAndSendStaticBeaconToWindow = () => {
  window.processClientDeviceAndSendStaticBeacon = ({
    reverbUrl,
    forwardingUrl = '',
  }) => {
    const {
      screen: { width, height, colorDepth, pixelDepth },
      innerWidth,
      innerHeight,
    } = window;

    const now = new Date();
    const hours = now.getHours();
    const mins = now.getMinutes();
    const secs = now.getSeconds();
    const epochTimestamp = now.getTime().toString();

    // COOKIE SETTINGS
    const cookieName = 'atuserid';
    const days = 397; // = 13 months
    const expires = days * 24 * 60 * 60; // days in seconds

    const getAtUserIdFromCookie = () => {
      const match = document.cookie.match(/(?:^|;\s*)atuserid=([^;]*)/);

      const atUserIdCookie = match?.[1] as string;

      if (atUserIdCookie) {
        const { val } = JSON.parse(decodeURIComponent(atUserIdCookie));

        return { val };
      }
      return { val: null };
    };

    const user = getAtUserIdFromCookie();

    if (!user.val && window.crypto && crypto.randomUUID) {
      user.val = crypto.randomUUID();
    }

    const stringifiedCookieValue = JSON.stringify(user);
    const encodedCookieValue = encodeURIComponent(stringifiedCookieValue);

    document.cookie = `${cookieName}=${encodedCookieValue}; path=/; max-age=${expires}; Secure;`;

    const screenResolutionColourDepth = [
      width || 0,
      height || 0,
      colorDepth || 0,
      pixelDepth || 0,
    ].join('x');

    const browserViewportResolution = [innerWidth || 0, innerHeight || 0].join(
      'x',
    );

    const timestamp = [hours, mins, secs].join('x');
    const isLiteSite = window.location.pathname?.includes('.lite');

    const params: Record<string, string> = {
      r: screenResolutionColourDepth,
      re: browserViewportResolution,
      hl: timestamp,
      app_type: isLiteSite ? 'lite' : 'responsive',
    };

    if (navigator.language) params.lng = navigator.language;
    if (user.val) params.idclient = user.val;

    params.ref = document.referrer || '';

    if (reverbUrl) {
      let processedReverbUrl = reverbUrl
        .replace('{screenResolutionColourDepth}', params.r)
        .replace('{browserViewportResolution}', params.re)
        .replace('{timestamp}', params.hl)
        .replace('{language}', params.lng)
        .replaceAll('{referrer}', params.ref)
        .replace('{idclient}', params.idclient)
        .replace('{epochTimestamp}', epochTimestamp)
        .replace('{forwardingLink}', forwardingUrl)
        .replaceAll('ref=&', '')
        .replace(/&ref=$/, ''); // removes empty ref at end of URL

      const searchParams = new URLSearchParams(window.location.search);

      searchParams.forEach((value, key) => {
        if (
          key.startsWith('utm_') ||
          key.startsWith('at_') ||
          key.startsWith('xtor')
        ) {
          processedReverbUrl +=
            `&${encodeURIComponent(key)}=${encodeURIComponent(value)}`
              .replace('at_', 'src_')
              .replace('xtor', 'xto');
        }
      });
      window.sendStaticBeacon(processedReverbUrl);
    }
  };
};

// Keep this entry point ES5-compatible so Opera Mini can skip the modern tracker.
// eslint-disable-next-line func-names
export default function (reverbUrl: string, isOperaProxyFn: () => boolean) {
  if (isOperaProxyFn()) return;

  // eslint-disable-next-line func-names
  window.addEventListener('load', function () {
    // eslint-disable-next-line object-shorthand
    window.processClientDeviceAndSendStaticBeacon({ reverbUrl: reverbUrl });
  });
}
