import { Example, Section } from '../_components/Section';
import { BrandLockup } from '../../components/shell/BrandLockup';

/** Бренд та ідентичність: тон, знак і голос. */
export function BrandSection() {
  return (
    <Section
      id="brand"
      title="Бренд та ідентичність"
      intro="FADE — барбершоп точності: темна база, монохром, стриманий рух. Бренд задає тон, токени роблять його однаковим на всіх поверхнях."
    >
      <div className="grid gap-4 md:grid-cols-2">
        <Example label="Wordmark / характер">
          <BrandLockup className="h-8 w-auto" />
          <p className="mt-4 text-body text-fg-secondary">Точність форми. Мистецтво бритви.</p>
        </Example>
        <Example label="Monochrome-first">
          <p className="text-body text-fg-secondary">
            Сіра шкала — фірмовий вираз. Колір у UI лише семантичний: стан, помилка, AI-флоу.
          </p>
        </Example>
        <Example label="Геометрія">
          <p className="text-body text-fg-secondary">
            Геометрія, 1px-межі, рівні поверхонь. Глибина — контрастом, не декоративними тінями.
          </p>
        </Example>
        <Example label="Тиша">
          <p className="text-body text-fg-secondary">
            Без золота, градієнтів в інтерфейсі та «преміум»-блиску. Дозований синій — світло, не фарба.
          </p>
        </Example>
        <Example label="Голос · так">
          <p className="text-body text-fg">«Ваш час. Ваш майстер. Ваша форма.»</p>
          <p className="mt-2 text-caption text-fg-muted">Коротко, на «ви», без окличних і тиску.</p>
        </Example>
        <Example label="Голос · ні">
          <p className="text-caption text-fg-secondary">«Ексклюзивна преміум пропозиція!!! Золотий сертифікат!!!»</p>
        </Example>
      </div>
    </Section>
  );
}