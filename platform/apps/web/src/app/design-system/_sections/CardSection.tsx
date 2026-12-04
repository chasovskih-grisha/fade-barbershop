'use client';

import { Avatar, Badge, Card, PriceBreakdown, ProgressBar, RatingStars, StatusPill } from '@fade/ui';
import { Example, Section } from '../_components/Section';
import { SpecTable } from '../_components/SpecTable';

const PILLS = ['booked', 'confirmed', 'in_progress', 'completed', 'cancelled', 'no_show', 'waitlist_hold'] as const;

/** Картки, бейджі, піли статусів, аватар і ціна. */
export function CardSection() {
  return (
    <Section
      id="cards"
      title="Картки, бейджі та піли"
      intro="Картка — поверхня raised + 1px межа; інтерактивна картка додає hover-межу й focus-ring. Статус візиту завжди показує StatusPill — мапа однакова на всіх поверхнях."
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <Example label="Card · статична та інтерактивна">
          <div className="flex flex-col gap-3">
            <Card>
              <p className="font-medium text-fg">Класична стрижка</p>
              <p className="text-caption text-fg-muted">45 хв · майстер Олег</p>
            </Card>
            <Card interactive>
              <p className="font-medium text-fg">Fade + борода</p>
              <p className="text-caption text-fg-muted">75 хв · 850 ₴</p>
            </Card>
          </div>
        </Example>
        <Example label="Badge · тони">
          <div className="flex flex-wrap gap-2">
            <Badge>Нейтральний</Badge>
            <Badge tone="accent">AI</Badge>
            <Badge tone="success">Успіх</Badge>
            <Badge tone="warning">Увага</Badge>
            <Badge tone="danger">Помилка</Badge>
            <Badge tone="info">Інфо</Badge>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {PILLS.map((status) => (
              <StatusPill key={status} status={status} />
            ))}
          </div>
        </Example>
        <Example label="Avatar · розміри та статус">
          <div className="flex items-end gap-3">
            <Avatar name="Олег" size="sm" />
            <Avatar name="Олег" size="md" status="online" />
            <Avatar name="Олег" size="lg" />
          </div>
        </Example>
        <Example label="Лояльність і ціна">
          <ProgressBar value={4} ariaValueText="4 з 7 візитів" />
          <div className="mt-3">
            <RatingStars value={4} />
          </div>
          <div className="mt-4">
            <PriceBreakdown
              service={{ label: 'Fade + борода', amount: 850 }}
              discounts={[{ label: 'Постійний клієнт', amount: 85 }]}
              finalAmount={765}
            />
          </div>
        </Example>
      </div>
      <div className="mt-4">
        <SpecTable
          columns={['Тон', 'Токен', 'Використання']}
          rows={[
            ['neutral', 'interactive', 'Заброньовано, другорядне'],
            ['info', 'semantic-info', 'Підтверджено'],
            ['warning', 'semantic-warning', 'Waitlist hold'],
            ['success', 'semantic-success', 'Завершено'],
            ['danger', 'semantic-danger', 'Помилка, no-show'],
          ]}
        />
      </div>
    </Section>
  );
}
