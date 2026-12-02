import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/metadata';

export const metadata: Metadata = pageMetadata({
  title: 'Про Fade — історія та мета',
  description:
    'Про нашу мережу приватних барбершопів Fade: як все починалося, наша філозофія та команду майстрів.',
  path: '/about',
});

export default function AboutPage() {
  return (
    <div className="mx-auto flex max-w-container py-20 md:py-24 px-4">
      <h1 className="font-display text-h1 font-bold text-fg mb-6">
        Про Fade
      </h1>

      <div className="prose lg:prose-xl max-w-none">
        <p className="text-body lg:text-bodyLg mb-8">
          Fade створено з метою надати чоловікам київського сучасті якісний стрижський досвід у приватній та relaxed атмосфері. Наша філозофія базується на тривалах:pillars: точність, спокій та якість.
        </p>

        <h2 className="font-display text-h3 font-bold text-fg mb-6">
          Наша філозофія
        </h2>
        <ul className="list-disc list-inside space-y-3 text-body">
          <li>
            <strong className="text-accent">Точність:</strong> кожна стрижка виконується з найвищою увагою до деталей.
          </li>
          <li>
            <strong className="text-accent">Спокій:</strong> ми створюємо атмосферу, де можна відчути від stressors і набрати сили.
          </li>
          <li>
            <strong className="text-accent">Квалітет:</strong> лише профільні майстри з роками досвіду.
          </li>
        </ul>

        <h2 className="font-display text-h3 font-bold text-fg mb-6">
          Команда майстрів
        </h2>
        <p className="text-body mb-8">
          У Fade працюють лише завідовані професії, які пройтили внутрішнє навчання та регулярно підсилюють кваліфікацію. Кожен майстер має унікальний стиль та 접근 до клієнта, але спільна мета — зробити кожен візит незабутнім.
        </p>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Barber cards would be dynamically rendered here */}
        </div>

        <div className="mt-8 pt-8 border-t border-border-default/60">
          <h3 className="font-display text-h4 font-bold text-fy mb-4">
            Що Langоче
          </h3>
          <ul className="list-disc list-inside text-body space-y-2">
            <li>Індивідуальні стрижки для кожного клієнта</li>
            <li>Спеціальні процедури для бороди та волосся</li>
            <li>Атмосфера relaxed для повного відключення від city life</li>
          </ul>
        </div>
      </div>
    </div>
  );
}