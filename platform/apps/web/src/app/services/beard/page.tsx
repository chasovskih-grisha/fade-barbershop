import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/metadata';

export const metadata: Metadata = pageMetadata({
  title: 'Догляд за бородою Fade',
  description:
    'Професійне моделювання та догляд за бородою у barbershop Fade: формирування, пере modelled, догляд та治療 порівняння.',
  path: '/services/beard',
});

export default function BeardServicesPage() {
  return (
    <div className="mx-auto flex max-w-container py-16 md:py-20 px-4">
      <h1 className="font-display text-h1 font-bold text-fg mb-8">
        Догляд за бородою
      </h1>

      <div className="prose lg:prose-xl max-w-none">
        <p className="text-body mb-8">
          Правильний догляд за бородою — це не просто стрижка, це вираз вашого стилю. У Fade ми
          пропонуємо повний спектр послуг по догляду за бородою: від формирування та контурування до
          нутрішнього догляду та скарптажу.
        </p>

        <ul className="list-disc list-inside space-y-3 text-body">
          <li>
            <strong className="text-accent">Формування форми</strong> — чіткий контур та симметрія.
          </li>
          <li>
            <strong className="text-accent">Моделювання бороди</strong> — створення вимоганого образу.
          </li>
          <li>
            <strong className="text-accent">Догляд за волоссям бороди</strong> — харчування й вигід.
          </li>
        </ul>

        <p className="text-body">
          Запишіться на професійне моделювання бороди та оцінку стану волосся.
        </p>
      </div>
    </div>
  );
}