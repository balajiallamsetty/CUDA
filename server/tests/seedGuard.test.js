import { shouldRefuseProductionSeed } from '../src/utils/seedAdmin.js';

describe('production seed guard', () => {
  it('refuses production unless the confirm flag is exactly true', () => {
    expect(shouldRefuseProductionSeed({ NODE_ENV: 'production' })).toBe(true);
    expect(shouldRefuseProductionSeed({ NODE_ENV: 'production', SEED_CONFIRM: 'false' })).toBe(true);
    expect(shouldRefuseProductionSeed({ NODE_ENV: 'production', SEED_CONFIRM: 'true' })).toBe(false);
    expect(shouldRefuseProductionSeed({ NODE_ENV: 'test' })).toBe(false);
  });
});
