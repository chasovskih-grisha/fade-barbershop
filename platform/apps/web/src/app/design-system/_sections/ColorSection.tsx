import tokens from '@fade/design-tokens/tokens.json';
import { Section } from '../_components/Section';
import { SpecTable } from '../_components/SpecTable';
import { Swatch } from '../_components/Swatch';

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
      ['text.primary', color.text.primary.value, 'Основний текст', 'text-fg'],
      ['text.secondary', color.text.secondary.value, 'Другорядний', 'text-fg-secondary'],
      ['text.muted', color.text.muted.value, 'Підписи, placeholder', 'text-fg-muted'],
    ],
  },
  {
    label: 'Акцент та інтеракція',
    columns: 'grid-cols-2',
    items: [
      ['accent.solid', color.accent.solid.value, 'Primary CTA', 'bg-accent'],
      ['accent.blue', color.accent.blue.value, 'AI-флоу, focus', 'text-fg'],
      ['interactive', color.interactive.default.value, 'Другорядні дії', 'bg-interactive'],
      ['line.strong', color.border.strong.value, 'Сильна межа', 'border-line-strong'],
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
  } as const,
];

/** Кольори та семантика. Значення живуть лише в tokens.json. */
export function ColorSection() {
  return (
    <Section
      id="colors"
      title="Кольори та семантика"
      intro="Значення живуть лише в tokens.json. Екрани використовують утиліти (bg-surface-base, text-fg, border-line) — не hex. Синій accent.blue — тільки AI та focus-visible."
    >
      <div className="grid gap-6 md:grid-cols-2">
        {GROUPS.map((group) => (
          <div key={group.label}>
            <p className="mb-3 text-caption font-medium text-fg">{group.label}</p>
            <div className={`grid gap-3 ${group.columns}`}>
              {group.items.map(([token, value, usage, chip]) => (
                <Swatch key={token} token={token} value={value} usage={usage} chip={chip} />
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-6">
        <SpecTable
          columns={['Пара', 'Контраст', 'Поріг', 'Статус']}
          rows={[
            ['text.primary / surface.base', '17.56:1', '4.5:1 (AA)', 'AAA'],
            ['text.secondary / surface.base', '7.35:1', '4.5:1 (AA)', 'AA'],
            ['text.muted / surface.base', '5.79:1', '4.5:1 (AA)', 'AA'],
            ['accent.blue / surface.base', '5.25:1', '4.5:1 (AA)', 'AA'],
          ]}
        />
      </div>
    </Section>
  );
}