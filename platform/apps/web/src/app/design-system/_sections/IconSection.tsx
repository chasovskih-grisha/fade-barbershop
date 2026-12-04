import { Icon } from '@fade/ui';
import type { IconName } from '@fade/ui';
import { Example, Section } from '../_components/Section';

const NAMES: IconName[] = [
  'menu', 'close', 'chevron-right', 'chevron-left', 'arrow-back', 'back',
  'user', 'phone', 'mail', 'map-pin', 'clock', 'globe',
  'check', 'alert', 'info', 'star', 'scissors', 'image', 'sun', 'moon',
  'telegram', 'viber', 'whatsapp', 'instagram', 'facebook',
];

/** Єдиний набір: 25 гліфів, два розміри, два stroke. */
export function IconSection() {
  return (
    <Section
      id="icons"
      title="Іконки"
      intro="Один набір, сітка 24px, stroke 1.5–2, колір — currentColor. Декоративна іконка aria-hidden; змістовна отримує label і role=img. Змішувати набори заборонено."
    >
      <Example label={`${NAMES.length} іконок у @fade/ui`}>
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {NAMES.map((name) => (
            <li key={name} className="flex flex-col items-center gap-2 rounded-card border border-line bg-surface-base px-2 py-3">
              <Icon name={name} />
              <span className="text-center text-caption text-fg-muted">{name}</span>
            </li>
          ))}
        </ul>
      </Example>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <Example label="Розміри">
          <div className="flex items-end gap-6 text-fg">
            <Icon name="scissors" size={16} />
            <Icon name="scissors" size={24} />
            <Icon name="scissors" size={24} strokeWidth={2} />
          </div>
          <p className="mt-3 text-caption text-fg-muted">16 · 24 / 1.5 · 24 / 2</p>
        </Example>
        <Example label="Доступність">
          <p className="text-body text-fg-secondary">
            <Icon name="phone" size={16} label="Телефон" /> — озвучується. Без label іконка декоративна і
            прихована від скрінрідера.
          </p>
        </Example>
      </div>
    </Section>
  );
}
