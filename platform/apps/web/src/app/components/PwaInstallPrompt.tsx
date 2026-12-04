'use client';

// T-053k: add-to-home-screen CTA for the booking flow. The browser only fires
// `beforeinstallprompt` when the manifest is installable, so the CTA is absent
// on unsupported browsers instead of being a dead button.
import { useEffect, useState } from 'react';
import { Button } from '@fade/ui';
import {
  INSTALL_DISMISSED_KEY,
  isStandalone,
  readDismissed,
  shouldOfferInstall,
  type InstallPromptEvent,
} from '@/lib/pwa-install';

function standaloneNow(): boolean {
  const matchesStandalone = window.matchMedia?.('(display-mode: standalone)').matches === true;
  const displayMode = matchesStandalone ? 'standalone' : undefined;
  const ios = (window.navigator as Navigator & { standalone?: boolean }).standalone;
  return isStandalone(displayMode, ios);
}

export function PwaInstallPrompt() {
  const [promptEvent, setPromptEvent] = useState<InstallPromptEvent | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const dismissed = readDismissed(window.localStorage);
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setPromptEvent(event as InstallPromptEvent);
      setVisible(shouldOfferInstall(standaloneNow(), dismissed));
    };
    const onInstalled = () => {
      setVisible(false);
      setPromptEvent(null);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  async function install() {
    if (!promptEvent) return;
    setVisible(false);
    await promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    if (choice?.outcome === 'dismissed') window.localStorage.setItem(INSTALL_DISMISSED_KEY, '1');
  }

  function dismiss() {
    window.localStorage.setItem(INSTALL_DISMISSED_KEY, '1');
    setVisible(false);
  }

  if (!visible || !promptEvent) return null;

  return (
    <div
      role="region"
      aria-label="Встановлення застосунку"
      className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-line bg-surface-raised p-4 text-body"
    >
      <p className="text-fg">Записуйтесь швидше — додайте Fade на головний екран.</p>
      <div className="flex items-center gap-2">
        <Button size="sm" onClick={() => void install()}>
          Встановити
        </Button>
        <Button size="sm" variant="ghost" onClick={dismiss}>
          Не зараз
        </Button>
      </div>
    </div>
  );
}
