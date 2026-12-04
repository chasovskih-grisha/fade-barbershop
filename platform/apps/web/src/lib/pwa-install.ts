// Add-to-home-screen plumbing (T-053k): the browser fires `beforeinstallprompt`
// when the manifest is installable; we keep the event until the guest asks to install.

export const INSTALL_DISMISSED_KEY = 'fade-pwa-install-dismissed';

export interface InstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice?: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

/** Already running from the home screen — no install CTA. */
export function isStandalone(displayMode: string | undefined, iosStandalone?: boolean): boolean {
  return displayMode === 'standalone' || iosStandalone === true;
}

export function shouldOfferInstall(standalone: boolean, dismissed: boolean): boolean {
  return !standalone && !dismissed;
}

export function readDismissed(storage: Pick<Storage, 'getItem'> | undefined): boolean {
  return storage?.getItem(INSTALL_DISMISSED_KEY) === '1';
}
