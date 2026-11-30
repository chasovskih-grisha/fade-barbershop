import Link from 'next/link';

export default function GiftPage() {
  return (
    <div className="p-8 max-w-lg mx-auto">
      <h1 className="font-display text-h2 mb-6">Подарування сертифікату</h1>
      <p className="text-body text-fg-secondary mb-8">
        Купуйте сертифікати онлайн і презентуйте їх у будь-яку студію мережі Fade.
        Ідеально, як подарунок або собі самому.
      </p>
      <div className="space-y-4">
        <Link
          href="/account/referrals"
          className="inline-block bg-accent text-accent-fg rounded-md px-4 py-2 text-caption font-medium hover:bg-accent-fg/90 transition-colors"
        >Купити сертифікат</Link>
        <Link
          href="/account/referrals"
          className="inline-block border border-line rounded-md px-4 py-2 text-caption font-medium hover:text-fg-secondary transition-colors"
        >Перевірити баланс</Link>
      </div>
    </div>
  );
}