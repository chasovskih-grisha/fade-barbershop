const path = require('path');
const CompressionPlugin = require('compression-webpack-plugin');
const createNextIntlPlugin = require('next-intl/plugin');

// next-intl: локалі й каталоги повідомлень живуть у `src/i18n.ts` (T-4612b).
const withNextIntl = createNextIntlPlugin('./src/i18n.ts');

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  compress: true,
  poweredByHeader: false,
  outputFileTracingRoot: __dirname,
  transpilePackages: ['@fade/contracts', '@fade/domain-shared', '@fade/design-tokens', '@fade/ui'],
  experimental: {
    // Critical CSS для сторінок, які Next рендерить на етапі build (robots,
    // sitemap, статичні маршрути). Динамічний hero critters не обробляє:
    // його критичні токени інлайняться в <head> з layout.tsx (css-text).
    optimizeCss: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  webpack(config, { dev, isServer }) {
    // Dev containers keep node_modules from image build (ADR 0018) and bind-mount
    // packages/. Alias the kit so a stale image still resolves the lockup.
    config.resolve.alias = {
      ...config.resolve.alias,
      '@fade/brand-assets/assets': path.resolve(__dirname, '../../packages/brand-assets/assets'),
    };

    if (!dev && !isServer) {
      config.plugins.push(
        new CompressionPlugin({
          filename: '[path][base].gz',
          algorithm: 'gzip',
          test: /\.(js|css|html|svg)$/,
          threshold: 10240,
          minRatio: 0.8,
        })
      );
    }

    return config;
  },
  async rewrites() {
    const api = process.env.API_ORIGIN ?? 'http://localhost:13000';
    return [
      { source: '/locations/nearest', destination: `${api}/locations/nearest` },
      { source: '/booking/:path*', destination: `${api}/booking/:path*` },
      // T-090c: публічна перевірка промокоду з поля «Промокод» (DSC-WEB-01…03).
      { source: '/discounts/validate-promo', destination: `${api}/discounts/validate-promo` },
      { source: '/appointments/:path*', destination: `${api}/appointments/:path*` },
      // T-4619b/T-4619c: лише публічне списання депозиту. Решта payment-ендпоінтів
      // (refunds/onsite) не проксіюється на публічний origin.
      {
        source: '/payment/bookings/:bookingId/deposit',
        destination: `${api}/payment/bookings/:bookingId/deposit`,
      },
      { source: '/haircut-ai/:path*', destination: `${api}/haircut-ai/:path*` },
      { source: '/identity/:path*', destination: `${api}/identity/:path*` },
      { source: '/content/articles/:path*', destination: `${api}/content/articles/:path*` },
      // Кабінет кличе чат і відгуки з того самого origin. Без проксі браузер
      // отримує HTML 404 сайту, а не JSON API.
      { source: '/messaging/:path*', destination: `${api}/messaging/:path*` },
      { source: '/feedback-surfaces/:path*', destination: `${api}/feedback-surfaces/:path*` },
      { source: '/feedback/:path*', destination: `${api}/feedback/:path*` },
      // RUM-маяк Core Web Vitals (T-4204) — той самий origin, без CORS.
      { source: '/telemetry/:path*', destination: `${api}/telemetry/:path*` },
      // Публічна назва флашу pre-launch аналітики. Реальний обробник живе в
      // `app/api/analytics/route.ts` (тека з `_` у Next — приватна, не маршрут).
      { source: '/_analytics', destination: '/api/analytics' },
    ];
  },
  images: {
    remotePatterns: [{ protocol: 'https', hostname: 'images.unsplash.com' }],
    dangerouslyAllowSVG: false,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
  async headers() {
    return [
      {
        // T-5027: the worker and manifest must bypass aggressive caching so
        // clients pick up new versions on the next visit.
        source: '/sw.js',
        headers: [
          { key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate' },
          { key: 'Service-Worker-Allowed', value: '/' },
        ],
      },
      {
        source: '/manifest.webmanifest',
        headers: [
          { key: 'Content-Type', value: 'application/manifest+json' },
          { key: 'Cache-Control', value: 'public, max-age=3600' },
        ],
      },
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-XSS-Protection', value: '1; mode=block' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(self), interest-cohort=()',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
        ],
      },
    ];
  },
};

module.exports = withNextIntl(nextConfig);
