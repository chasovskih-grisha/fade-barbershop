import { Button, EmptyState, Skeleton, TextField } from '@fade/ui';
import { Example, Section } from '../_components/Section';
import { SpecTable } from '../_components/SpecTable';
import { RetryDemo } from '../_interactive/RetryDemo';

/** П’ять станів списку: один регіон, без спінера на весь екран. */
export function StateSection() {
  return (
    <Section
      id="states"
      title="Стан-патерни: loading / empty / error / success / disabled"
      intro="Кожен список має один регіон станів. Loading — skeleton у формі майбутніх рядків, не спінер на весь екран. Error — банер із повтором того самого запиту. Empty — пояснення і CTA."
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <Example label="Loading · skeleton">
          <div className="flex flex-col gap-3 rounded-input bg-surface-base p-4">
            <Skeleton className="w-1/3" />
            <Skeleton className="h-8 w-full" variant="rect" />
            <Skeleton className="h-8 w-full" variant="rect" />
            <Skeleton className="h-8 w-4/5" variant="rect" />
          </div>
        </Example>
        <Example label="Empty · з наступною дією">
          <EmptyState
            iconName="clock"
            title="Вільних вікон немає"
            description="Оберіть інший день або станьте в лист очікування — ми напишемо, щойно з’явиться слот."
            action={<Button>У лист очікування</Button>}
          />
        </Example>
        <Example label="Error → retry → success">
          <RetryDemo />
        </Example>
        <Example label="Disabled · неактивні поля й дії">
          <TextField label="Послуга" value="Fade + борода" disabled readOnly />
          <div className="mt-3 flex items-center gap-3">
            <Button disabled>Підтвердити</Button>
            <span className="text-caption text-fg-muted">Недоступно до вибору слота</span>
          </div>
        </Example>
      </div>
      <div className="mt-4">
        <SpecTable
          columns={['Стан', 'Компонент', 'Правило']}
          rows={[
            ['loading', 'Skeleton / Button loading', 'Локальна зона, не спінер на всю сторінку'],
            ['empty', 'EmptyState', 'Пояснення + CTA, якщо дія є'],
            ['error', 'AlertBanner tone="error"', 'Повтор того самого запиту, кнопка блокується'],
            ['success', 'AlertBanner tone="success"', 'Коротко підтверджує результат'],
            ['disabled', 'opacity-50 + aria-disabled', 'Причина поруч, не лише сірий колір'],
          ]}
        />
      </div>
    </Section>
  );
}
