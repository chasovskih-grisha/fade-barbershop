import tokens from '@fade/design-tokens/tokens.json';
import { Button } from '@fade/ui';
import { Example, Section } from '../_components/Section';
import { SpecTable } from '../_components/SpecTable';

const RADII = [
  { name: 'micro', box: 'h-14 w-14 rounded-micro', value: tokens.radius.micro.value },
  { name: 'input', box: 'h-14 w-14 rounded-input', value: tokens.radius.input.value },
  { name: 'card', box: 'h-14 w-16 rounded-card', value: tokens.radius.card.value },
  { name: 'pill', box: 'h-14 w-20 rounded-pill', value: tokens.radius.pill.value },
] as const;

// Static map: Tailwind doesn't see dynamic `shadow-${key}`.
const ELEVATION = tokens.motion.elevation;
const SHADOWS = [
  { key: 'subtle', value: ELEVATION.subtle.value, cls: 'shadow-subtle' },
  { key: 'card', value: ELEVATION.card.value, cls: 'shadow-card' },
  { key: 'overlay', value: ELEVATION.overlay.value, cls: 'shadow-overlay' },
];

/** Радіуси, стримані тіні, межі й кільце фокуса. */
export function EffectSection() {
  return (
    <Section
      id="effects"
      title="Межі, радіуси, тіні, ефекти"
      intro="Глибина насамперед рівнями поверхонь і 1px-межами. Тіні стримані. Фокус це 2px accent.blue з offset на поверхні, не заливка і не glow."
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <Example label="Радіуси">
          <div className="flex flex-wrap items-end gap-4">
            {RADII.map((radius) => (
              <div key={radius.name} className="flex flex-col items-center gap-2">
                <div className={`border border-line-strong bg-interactive ${radius.box}`} />
                <span className="text-caption text-fg-muted">{radius.name}</span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-caption tabular-nums text-fg-muted">
            {RADII.map((radius) => radius.value).join(' · ')} px
          </p>
        </Example>
        <Example label="Тіні">
          <div className="grid grid-cols-2 gap-3">
            {SHADOWS.map((shadow) => (
              <div
                key={shadow.key}
                className={`flex h-12 items-center justify-center rounded-input border border-line bg-surface-base text-caption text-fg-secondary ${shadow.cls}`}
              >
                {shadow.key}
              </div>
            ))}
          </div>
        </Example>
        <Example label="Межі">
          <div className="flex flex-col gap-3">
            <div className="rounded-input border border-line px-3 py-2 text-caption text-fg-secondary">
              line · 1px
            </div>
            <div className="rounded-input border border-line-strong px-3 py-2 text-caption text-fg-secondary">
              line-strong · 1px
            </div>
            <div className="rounded-input px-3 py-2 text-caption text-fg-secondary ring-2 ring-accent-blue ring-offset-2 ring-offset-surface-raised">
              focus · 2px accent.blue
            </div>
          </div>
        </Example>
        <Example label="Focus">
          <Button className="ring-2 ring-accent-blue ring-offset-2 ring-offset-surface-base">
            Кільце фокуса
          </Button>
          <p className="mt-3 text-caption text-fg-muted">
            ring-2 ring-accent-blue, offset на поверхні. accent.blue лише для фокуса і AI.
          </p>
        </Example>
      </div>
      <div className="mt-4 flex flex-col gap-4">
        <SpecTable
          columns={['Радіус', 'Значення', 'Правило']}
          rows={RADII.map((radius) => [
            `radius.${radius.name}`,
            `${radius.value}px`,
            radius.name === 'micro'
              ? 'Мікроелементи всередині карток'
              : radius.name === 'pill'
                ? 'Бейджі та статуси'
                : 'Поля, картки, фокус',
          ])}
        />
        <SpecTable
          columns={['Тінь', 'CSS', 'Клас']}
          rows={SHADOWS.map((shadow) => [`elevation.${shadow.key}`, shadow.value, shadow.cls])}
        />
      </div>
    </Section>
  );
}