import { UTM_DEFAULTS, withUtmDefaults } from '../utm-defaults';

describe('withUtmDefaults (T-053f)', () => {
  it('прямий захід без міток отримує direct/none/direct', () => {
    expect(withUtmDefaults({})).toEqual(UTM_DEFAULTS);
  });

  it('збережені мітки не перетираються дефолтами', () => {
    const result = withUtmDefaults({ utm_source: 'google', utm_campaign: 'fade_launch' });

    expect(result).toEqual({
      ...UTM_DEFAULTS,
      utm_source: 'google',
      utm_campaign: 'fade_launch',
    });
  });

  it('порожнє значення мітки трактується як відсутнє', () => {
    expect(withUtmDefaults({ utm_source: '', utm_medium: 'cpc' })).toEqual({
      ...UTM_DEFAULTS,
      utm_medium: 'cpc',
    });
  });
});
