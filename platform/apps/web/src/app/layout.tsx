import '@fade/design-tokens/fonts';
import { tokensCss } from '@fade/design-tokens/css-text';
import './globals.css';
import type { Metadata, Viewport } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getMessages } from 'next-intl/server';
import tokens from '@fade/design-tokens/tokens.json';
import { PublicShell } from './components/shell/PublicShell';
import { AuthProvider } from './components/auth/AuthProvider';
import { RumReporter } from './components/RumReporter';
import { AnalyticsTracker } from './components/AnalyticsTracker';
import { ConversionIntelligenceTracker } from './components/ConversionIntelligenceTracker';
import { PwaRegistrar } from './components/PwaRegistrar';
import { getLocations } from '@/lib/api/locations';
import { isBookingOpen } from '@/lib/api/booking-readiness';

// Кореневий layout публічного сайту (T-4508): спільний shell + SEO-шаблон сторінок.
// Метадані сторінок перевизначають `title`/`description` через pageMetadata (lib/metadata).

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

// Критичний CSS першого пейнту. Hero рендериться динамічно, тому critters
// (optimizeCss вище) його не інлайнить; змінні токенів вставляємо в <head>
// самі — вони малі й детерміновані. Правила нижче лише фарбують перший кадр,
// повна типографіка/утиліти приходять звичайним stylesheet-ом.
const CRITICAL_CSS = [
  'html{background-color:var(--color-surface-base);color:var(--color-text-primary)}',
  'body{margin:0;background-color:var(--color-surface-base);color:var(--color-text-primary);font-family:var(--font-text)}',
].join('');

export const metadata: Metadata = {
  ...(siteUrl ? { metadataBase: new URL(siteUrl) } : {}),
  title: {
    default: 'Fade — барбершоп у Києві, запис онлайн',
    template: '%s · Fade',
  },
  description: 'Мережа барбершопів Fade: студії, майстри, послуги та онлайн-запис.',
  applicationName: 'Fade',
  formatDetection: { telephone: false },
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    title: 'Fade',
    statusBarStyle: 'default',
  },
};

export const viewport: Viewport = {
  // Колір береться з токену, а не з літерала (гейт «тільки токени»).
  themeColor: tokens.color.surface.base.value,
  width: 'device-width',
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  const messages = await getMessages();
  const bookingOpen = isBookingOpen(await getLocations());
  return (
    <html lang={locale}>
      <head>
        <style id="fade-tokens" dangerouslySetInnerHTML={{ __html: tokensCss }} />
        <style id="fade-critical" dangerouslySetInnerHTML={{ __html: CRITICAL_CSS }} />
      </head>
      <body>
        <NextIntlClientProvider locale={locale} messages={messages}>
          <RumReporter />
          <AnalyticsTracker />
          <ConversionIntelligenceTracker />
          <PwaRegistrar />
          <AuthProvider>
            <PublicShell bookingOpen={bookingOpen}>{children}</PublicShell>
          </AuthProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
