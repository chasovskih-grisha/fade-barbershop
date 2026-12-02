import { GiftNominalPicker } from '@/gift/GiftNominalPicker';

export const metadata = {
  title: 'Подарунковий сертифікат',
  description: 'Сертифікат на послуги барбершопу: обери номінал, оплати карткою, отримай код одразу.',
};

export default function GiftPage() {
  return <GiftNominalPicker />;
}
