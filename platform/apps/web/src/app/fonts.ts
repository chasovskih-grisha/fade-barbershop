import localFont from 'next/font/local';

export const fixelDisplay = localFont({
  src: [
    { path: '../../../../packages/design-tokens/fonts/FixelDisplay-SemiBold.woff2', weight: '600', style: 'normal' },
  ],
  weight: '600',
  style: 'normal',
  display: 'swap',
  fallback: ['system-ui', 'sans-serif'],
  variable: '--font-fixel-display',
});

export const fixelText = localFont({
  src: [
    { path: '../../../../packages/design-tokens/fonts/FixelText-Regular.woff2', weight: '400', style: 'normal' },
  ],
  weight: '400',
  style: 'normal',
  display: 'swap',
  fallback: ['system-ui', 'sans-serif'],
  variable: '--font-fixel-text',
});

export const fixel = {
  display: fixelDisplay,
  text: fixelText,
};
