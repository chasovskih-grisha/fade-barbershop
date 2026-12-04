import * as ui from '@fade/ui';
import { Example, Section } from '../_components/Section';

// Реєстр читається з реальних експортів @fade/ui, а не з рукописного списку:
// новий компонент з'являється тут у тому ж коміті, що й у пакеті.
const uiRecord = ui as Record<string, unknown>;
const EXPORTS = Object.keys(uiRecord)
  .filter((name) => /^[A-Z]/.test(name) && typeof uiRecord[name] === 'function')
  .sort();

/** Реєстр @fade/ui: спершу шукати тут, потім розширювати систему. */
export function InventorySection() {
  return (
    <Section
      id="inventory"
      title="Реєстр компонентів"
      intro="Нова UI-потреба спершу шукає компонент у @fade/ui. Немає — система розширюється, а не дублюється локально в екрані. Кожен компонент має usage, do/don't і всі стани."
    >
      <Example label={`${EXPORTS.length} компонентів @fade/ui`}>
        <ul className="flex flex-wrap gap-2">
          {EXPORTS.map((name) => (
            <li key={name} className="rounded-pill border border-line px-3 py-1 text-caption text-fg-secondary">
              {name}
            </li>
          ))}
        </ul>
      </Example>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        <Example label="Primitives">
          <p className="text-body text-fg-secondary">
            Button, Field, Input, Select, Checkbox, Badge, Card, Modal, Toast, Tabs, Table, Skeleton.
          </p>
        </Example>
        <Example label="Patterns">
          <p className="text-body text-fg-secondary">
            SlotPicker, PriceBreakdown, StatusPill, PhotoUpload, GalleryTile, ProgressBar, RatingStars,
            ChatBubble, Calendar.
          </p>
        </Example>
        <Example label="Governance">
          <p className="text-body text-fg-secondary">
            Токени — тільки з tokens.json. Hex у екранах заборонений (гейт design:values). LOC &lt; 100.
            Рев’ю — проти docs/design-system.md.
          </p>
        </Example>
      </div>
    </Section>
  );
}
