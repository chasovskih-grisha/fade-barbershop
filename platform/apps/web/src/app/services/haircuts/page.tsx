import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/metadata';

export const metadata: Metadata = pageMetadata({
  title: 'Стрижка і догляд за волоссям Fade',
  description:
    'Спеціалізовані процедури догляду за волоссям у barbershop Fade: фарбування, стилінг, терапевтичні процедури та стилізація.',
  path: '/services/haircuts',
});

export default function HaircutsServicesPage() {
  return (
    <div className="mx-auto flex max-w-container py-16 md:py-20 px-4">
      <h1 className="font-display text-h1 font-bold text-fg mb-8">
        Догляд за волоссям
      </h1>

      <div className="prose lg:prose-xl max-w-none">
        <p className="text-body mb-8">
          У Fade ми пропонуємо комплексний догляд за волоссям чоловіка. Від профі colour та фарбування
          до стилізації таトリмменгу. Використовуємо професійі продукти вищої якості для найкращих
          результатів.
        </p>

        <ul className="list-disc list-inside space-y-3 text-body">
          <li>
            <strong className="text-accent">Проф colour</strong> — якісне фарбування за фото або вимогою.
          </li>
          <li>
            <strong className="text-accent">Стилінг на подію</strong> — створення унікального образу.
          </li>
          <li>
            <strong className="text-accent">Терапевтичні процедури</strong> — відновлення й волосся.
          </li>
        </ul>

        <p className="text-body">
          Запишіться онлайн або отримайте консультацію щодо вибору правильного догляду для вашого типу волосся.
        </p>
      </div>
    </div>
  );
}