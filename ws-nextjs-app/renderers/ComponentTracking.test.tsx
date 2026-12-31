import ComponentTracking from './ComponentTracking';

describe('ComponentTracking', () => {
  it('serialises the tracking function and its dependencies into an inline script', () => {
    const inlineScript = ComponentTracking({
      enableStaticClickTrackingOnOperaMiniOnly: true,
      trackComponentViews: false,
      nonce: 'test-nonce',
    });
    const { children, nonce } = inlineScript.props;

    expect(nonce).toBe('test-nonce');
    expect(children).toContain('window.addEventListener');
    expect(children).toContain('isOperaProxyFn()');
    expect(children).toContain('addProcessClientDeviceAndSendStaticBeaconFn()');
    expect(children).toContain('viewTrackingFn()');
    expect(children).toContain('clickTrackingFn()');
    expect(children).toContain(
      JSON.stringify({
        enableStaticClickTrackingOnOperaMiniOnly: true,
        trackComponentViews: false,
      }),
    );
  });
});
