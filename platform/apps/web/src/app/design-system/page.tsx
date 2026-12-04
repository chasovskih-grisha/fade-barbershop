import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/metadata';
import { DesignSystemBody } from './_components/DesignSystemBody';

export const metadata: Metadata = pageMetadata({
  title: 'Дизайн-система',
  description:
    'Живий довідник токенів і компонентів Fade: кольори, типографіка, сітка, кнопки, форми, патерни запису та стани.',
  path: '/design-system',
  noIndex: true,
});

export default function DesignSystemPage() {
  return <DesignSystemBody />;
}
