import { Example, Section } from '../_components/Section';
import { BrandLockup } from '../../components/shell/BrandLockup';

const PRINCIPLES = [
  {
    title: 'Монохром',
    body: 'Сіра шкала є фірмовим виразом. Колір у UI лише для стану, помилки та AI.',
  },
  {
    title: 'Геометрія',
    body: '1px межі і рівні поверхонь. Глибина контрастом, не декоративною тінню.',
  },
  {
    title: 'Тиша',
    body: 'Без золота і градієнтів в інтерфейсі. Синій це світло фокуса, не фарба.',
  },
];

/** Бренд та ідентичність: знак, голос і три правила. */
export function BrandSection() {
  return (
    <Section
      id="brand"
      title="Бренд та ідентичність"
      intro="FADE це барбершоп точності: темна база, монохром, стриманий рух. Токени тримають цей тон на сайті, в адмінці та в застосунку."
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="flex min-h-52 flex-col justify-between rounded-card border border-line bg-surface-sunken p-6">
          <BrandLockup className="h-8 w-auto" />
          <div>
            <p className="font-display text-h2 text-fg">Точність форми.</p>
            <p className="mt-2 max-w-sm text-body text-fg-secondary">
              Мистецтво бритви. Темна база, монохром, стриманий рух.
            </p>
          </div>
        </div>
        <div className="grid gap-4">
          <Example label="Голос, так">
            <p className="font-display text-h4 text-fg">«Ваш час. Ваш майстер. Ваша форма.»</p>
            <p className="mt-2 text-caption text-fg-muted">Коротко, на «ви», без тиску.</p>
          </Example>
          <Example label="Голос, ні">
            <p className="text-body text-fg-muted line-through decoration-line">
              Ексклюзивна преміум пропозиція. Золотий сертифікат.
            </p>
            <p className="mt-2 text-caption text-fg-muted">Без окличних, золота і слова «преміум».</p>
          </Example>
        </div>
      </div>
      <ul className="mt-6 grid gap-4 md:grid-cols-3">
        {PRINCIPLES.map((item) => (
          <li key={item.title} className="border-t border-line pt-3">
            <p className="text-body font-medium text-fg">{item.title}</p>
            <p className="mt-1 text-caption text-fg-secondary">{item.body}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
