import { Button, buttonClass, Icon, IconButton } from '@fade/ui';
import { Example, Section } from '../_components/Section';
import { SpecTable } from '../_components/SpecTable';

/** Кнопки: чотири варіанти, три розміри, loading і disabled. */
export function ButtonSection() {
  return (
    <Section
      id="buttons"
      title="Кнопки та стани"
      intro="Primary — інверсія Bone/Ink, ніколи не велика заливка. Кожен варіант має hover, focus-visible, active, disabled і loading; touch-ціль — мінімум 44×44."
    >
      <div className="grid gap-4 md:grid-cols-2">
        <Example label="Варіанти">
          <div className="flex flex-wrap items-center gap-3">
            <Button>Записатися</Button>
            <Button variant="secondary">Обрати майстра</Button>
            <Button variant="ghost">Деталі</Button>
            <Button variant="destructive">Скасувати</Button>
          </div>
        </Example>
        <Example label="Розміри">
          <div className="flex flex-wrap items-center gap-3">
            <Button size="sm">Small</Button>
            <Button size="md">Medium</Button>
            <Button size="lg">Large / CTA</Button>
          </div>
        </Example>
        <Example label="Стани">
          <div className="flex flex-wrap items-center gap-3">
            <Button loading>Збереження…</Button>
            <Button variant="secondary" disabled>
              Недоступно
            </Button>
            <Button variant="ghost">
              Далі <Icon name="chevron-right" size={16} />
            </Button>
          </div>
          <p className="mt-3 text-caption text-fg-muted">
            Loading блокує повторний клік (aria-busy). Disabled — 50% opacity і pointer-events-none.
          </p>
        </Example>
        <Example label="Іконка і посилання">
          <div className="flex flex-wrap items-center gap-3">
            <IconButton name="menu" label="Меню" />
            <IconButton name="close" label="Закрити" variant="secondary" />
            <a className={buttonClass()} href="#buttons">
              Записатися
            </a>
          </div>
          <p className="mt-3 text-caption text-fg-muted">
            IconButton і посилання беруть buttonClass: ті самі варіанти, що кнопка на сайті, в адмінці
            і в mobile-кіті.
          </p>
        </Example>
      </div>
      <div className="mt-4">
        <SpecTable
          columns={['Варіант', 'Фон', 'Текст', 'Коли']}
          rows={[
            ['primary', 'accent (Bone)', 'accent-fg (Ink)', 'Головна дія екрана — одна'],
            ['secondary', 'interactive', 'fg', 'Альтернатива поруч із primary'],
            ['ghost', 'transparent', 'fg', 'Третинна дія, тулбари'],
            ['destructive', 'semantic-danger', 'accent-fg', 'Необоротна дія + підтвердження'],
          ]}
        />
      </div>
    </Section>
  );
}
