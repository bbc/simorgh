import { ReactSDKClient } from '@optimizely/react-sdk';
import decideOnce from './decideOnce';

describe('decideOnce', () => {
  it('does not cache a decision that failed, so a later call can retry', async () => {
    const error = new Error('Not ready');
    const optimizely = {
      onReady: jest
        .fn()
        .mockRejectedValueOnce(error)
        .mockResolvedValueOnce({ success: true }),
      decide: jest.fn(() => ({ variationKey: 'control' })),
    } as unknown as ReactSDKClient;

    await expect(decideOnce(optimizely, 'my_experiment')).rejects.toBe(error);
    await expect(decideOnce(optimizely, 'my_experiment')).resolves.toBe(
      'control',
    );
    expect(optimizely.onReady).toHaveBeenCalledTimes(2);
  });
});
