import {
  INSTALL_DISMISSED_KEY,
  isStandalone,
  readDismissed,
  shouldOfferInstall,
} from '../pwa-install';

describe('PWA install prompt rules (T-053k)', () => {
  it('treats the home-screen display mode and iOS standalone flag as installed', () => {
    expect(isStandalone('standalone')).toBe(true);
    expect(isStandalone(undefined, true)).toBe(true);
    expect(isStandalone('browser')).toBe(false);
    expect(isStandalone(undefined, false)).toBe(false);
  });

  it('offers the install CTA only outside the app and before dismissal', () => {
    expect(shouldOfferInstall(false, false)).toBe(true);
    expect(shouldOfferInstall(true, false)).toBe(false);
    expect(shouldOfferInstall(false, true)).toBe(false);
  });

  it('reads the dismissal flag from storage', () => {
    expect(readDismissed({ getItem: () => '1' })).toBe(true);
    expect(readDismissed({ getItem: () => null })).toBe(false);
    expect(readDismissed(undefined)).toBe(false);
    expect(readDismissed({ getItem: () => '1' })).toBe(true);
    expect(INSTALL_DISMISSED_KEY).toBe('fade-pwa-install-dismissed');
  });
});
