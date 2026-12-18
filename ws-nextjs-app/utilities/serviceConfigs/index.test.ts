import services from '#app/lib/config/services';
import serviceConfigs from '.';

describe('serviceConfigs', () => {
  it('provides a configuration for every registered service and variant', () => {
    expect(Object.keys(serviceConfigs).sort()).toEqual([...services].sort());
    services.forEach(service => {
      const variants = Object.values(serviceConfigs[service]);
      expect(variants.length).toBeGreaterThan(0);
      variants.forEach(config => {
        expect(config).toEqual(expect.objectContaining({ service }));
      });
    });
  });
});
