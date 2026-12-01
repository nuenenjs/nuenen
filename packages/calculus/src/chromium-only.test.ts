import { describe, expect, it } from 'vitest';

// TypeScript's DOM lib does not declare `navigator.userAgentData`, so it is read as `unknown` and narrowed.
function userAgentBrands(): readonly string[] {
  if (typeof navigator === 'undefined' || !('userAgentData' in navigator)) {
    return [];
  }

  const userAgentData: unknown = Reflect.get(navigator, 'userAgentData');

  if (typeof userAgentData !== 'object' || userAgentData === null) {
    return [];
  }

  const brands: unknown = Reflect.get(userAgentData, 'brands');

  if (!Array.isArray(brands)) {
    return [];
  }

  return brands.flatMap((entry: unknown) => {
    if (typeof entry !== 'object' || entry === null) {
      return [];
    }

    const brand: unknown = Reflect.get(entry, 'brand');

    return typeof brand === 'string' ? [brand] : [];
  });
}

describe('the engine running the browser project', () => {
  it('is Chromium', () => {
    const brands = userAgentBrands();

    expect(brands).toContain('Chromium');
  });
});
