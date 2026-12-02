import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/metadata';

export const metadata: Metadata = pageMetadata({
  title: 'Стрижки для чоловіка Fade',
  description:
    'Профільні стрижки для чоловіка у barbershop Fade: класичні стрижки,Fade техніки та комбо-вирішення. Точні ціни та консультація з майстра.',
  path: '/services/men',
});

export default function MenServicesPage() {
  return (
    <div className="mx-auto flex max-w-container py-16 md:py-20 px-4">
      <h1 className="font-display text-h1 font-bold text-fg mb-8">
        Стрижки для чоловіка
      </h1>

      <div className="prose lg:prose-xl max-w-none">
        <p className="text-body mb-8">
          У Fade ми розумемо, що правильна стрижка — це fundament вашого стилю. Наші майстри мають
          многороковий досвід і працюють з найсучаснішими техніками,包括 Fade стрижки, класичні
          стрижки та комбо-вирішення, що поєчують стрижку з доглядом за бородою.
        </p>

        <ul className="list-disc list-inside space-y-3 text-body">
          <li>
            <strong className="text-accent">Класична стрижка</strong> — тривалий результат та чиста форма.
          </li>
          <li>
            <strong className="text-accent">Fade стрижка</strong> — плавний перехід від коріньків до волосся.
          </li>
          <li>
            <strong className="text-accent">Стрижка + борода</strong> — комплексне вирішення за одну сесію.
          </li>
        </ul>

        <p className="text-body">
          Запишіться онлайн за 10 секунд або забронюйте консультацію з майстром.
        </p>
      </div>
    </div>
  );
}