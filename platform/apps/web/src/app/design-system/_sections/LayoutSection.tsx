import tokens from '@fade/design-tokens/tokens.json';
import { Example, Section } from '../_components/Section';
import { SpecTable } from '../_components/SpecTable';

const BAR = ['w-2', 'w-4', 'w-6', 'w-8', 'w-12', 'w-16', 'w-24', 'w-32'] as const;
const SPACE = tokens.spacing.scale.map((px, index) => ({
  px,
  token: `space-${index + 1}`,
  bar: BAR[index] ?? 'w-2',
}));

const BREAKS: [string, number, string][] = [
  ['xs', tokens.grid.web.maxXs.value, 'Mobile portrait'],
  ['sm', tokens.grid.web.maxSm.value, 'Large phone'],
  ['md', tokens.grid.web.maxMd.value, 'Tablet'],
  ['lg', tokens.grid.web.maxLg.value, 'Small desktop'],
  ['xl', tokens.grid.web.maxXl.value, 'Desktop'],
  ['2xl', tokens.grid.web.max2xl.value, 'Wide desktop'],
];

/** Сітка, шкала 4px і брейкпоінти з tokens.json. */
export function LayoutSection() {
  return (
    <Section
      id="layout"
      title="Сітка, проміжки, breakpoints"
      intro="База 4px. Контейнер 1200px, 12 колонок на desktop і одна колонка на mobile. Mobile-first: спершу малий екран, далі md/lg."
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <Example label="Шкала проміжків · spacing.scale">
          <ul className="flex flex-col gap-2">
            {SPACE.map((step) => (
              <li key={step.token} className="flex items-center gap-3">
                <span className="w-12 text-caption tabular-nums text-fg-secondary">{step.px}px</span>
                <span className={`h-2 rounded-pill bg-fg-muted ${step.bar}`} />
                <span className="text-caption text-fg-muted">{step.token}</span>
              </li>
            ))}
          </ul>
        </Example>
        <Example label="12-колонна сітка · max-w-container">
          <div className="grid grid-cols-12 gap-1">
            {Array.from({ length: 12 }, (_, index) => (
              <div
                key={index}
                className="flex h-8 items-center justify-center rounded-micro bg-interactive text-caption text-fg"
              >
                {index + 1}
              </div>
            ))}
          </div>
          <p className="mt-3 text-caption text-fg-muted">
            Контейнер {tokens.grid.web.container}px · padding {tokens.grid.mobile.screenPadding}px ·
            mobile — одна колонка.
          </p>
        </Example>
      </div>
      <div className="mt-4">
        <SpecTable
          columns={['Breakpoint', 'Значення', 'Типове застосування']}
          rows={BREAKS.map(([name, value, usage]) => [name, `${value}px`, usage])}
        />
      </div>
    </Section>
  );
}
