import tokens from '@fade/design-tokens/tokens.json';
import { Section } from '../_components/Section';
import { SpecTable } from '../_components/SpecTable';
import { Swatch } from '../_components/Swatch';
import { CONTRAST_ROWS } from '../_components/contrast';

const color = tokens.color;

const GROUPS = [
  {
    label: 'Поверхні',
    columns: 'grid-cols-3',
    items: [
      ['surface.base', color.surface.base.value, 'База сторінок', 'bg-surface-base'],
      ['surface.raised', color.surface.raised.value, 'Картки, модальні', 'bg-surface-raised'],
      ['surface.sunken', color.surface.sunken.value, 'Поля, вкладені зони', 'bg-surface-sunken'],
    ],
  },
  {
    label: 'Текст',
    columns: 'grid-cols-3',
    items: [
      ['text.primary', color.text.primary.value, 'Основний текст', 'bg-fg'],
      ['text.secondary', color.text.secondary.value, 'Другорядний', 'bg-fg-secondary'],
      ['text.muted', color.text.muted.value, 'Підписи, placeholder', 'bg-fg-muted'],
    ],
  },
  {
    label: 'Акцент та інтеракція',
    columns: 'grid-cols-2',
    items: [
      ['accent.solid', color.accent.solid.value, 'Primary CTA', 'bg-accent'],
      ['accent.blue', color.accent.blue.value, 'AI та focus', 'bg-accent-blue'],
      ['interactive', color.interactive.default.value, 'Другорядні дії', 'bg-interactive'],
      ['interactive.hover', color.interactive.hover.value, 'Hover', 'bg-interactive-hover'],
    ],
  },
  {
    label: 'Межі',
    columns: 'grid-cols-3',
    items: [
      ['border.default', color.border.default.value, 'Межа контрола', 'bg-line'],
      ['border.strong', color.border.strong.value, 'Hover, піли', 'bg-line-strong'],
      ['border.hairline', color.border.hairline.value, 'Контур карток', 'bg-line-hairline'],
    ],
  },
  {
    label: 'Семантика',
    columns: 'grid-cols-2',
    items: [
      ['success', color.semantic.success.value, 'Успіх, completed', 'bg-semantic-success'],
      ['warning', color.semantic.warning.value, 'Hold, увага', 'bg-semantic-warning'],
      ['danger', color.semantic.danger.value, 'Помилка, no-show', 'bg-semantic-danger'],
      ['info', color.semantic.info.value, 'Підтверджено', 'bg-semantic-info'],
    ],
  },
];

/** Кольори та семантика. Значення живуть лише в tokens.json. */
export function ColorSection() {
  return (
    <Section
      id="colors"
      title="Кольори та семантика"
      intro="Екрани беруть утиліти (bg-surface-base, text-fg, border-line), не hex. Синій accent.blue лише для AI та focus-visible. Заливка зразка читає CSS-змінну і змінюється зі світлою темою; hex у підписі це нічне значення."
    >
      <div className="grid gap-6 md:grid-cols-2">
        {GROUPS.map((group) => (
          <div key={group.label} className={group.label === 'Семантика' ? 'md:col-span-2' : undefined}>
            <p className="mb-3 text-caption font-medium text-fg">{group.label}</p>
            <div className={`grid gap-3 ${group.columns}`}>
              {group.items.map(([token, value, usage, chip]) => (
                <Swatch key={token ?? ''} token={token ?? ''} value={value ?? ''} usage={usage ?? ''} chip={chip ?? ''} />
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-6">
        <SpecTable columns={['Пара', 'Контраст', 'Поріг', 'Статус']} rows={CONTRAST_ROWS} />
        <p className="mt-3 text-caption text-fg-muted">
          Поріг як у contrast.mjs: текст 4.5:1, межі 3:1. Світлі пари міряються на Paper, не на Night.
        </p>
      </div>
    </Section>
  );
}
