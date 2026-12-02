import { EmptyState } from '@fade/ui';
import { ErrorState } from '@/app/components/states/ErrorState';
import { ActionLink } from '@/app/components/ActionLink';
import { BOOKING_OPENS_SOON_TEXT } from '@/lib/booking-availability';

const SHELL = 'mx-auto flex max-w-container flex-col gap-14 px-4 py-16 md:py-24';

export function BarbersError({ message }: { message: string }) {
  return (
    <div className={SHELL}>
      <ErrorState message={message} />
    </div>
  );
}

// T-4854: сторінка обіцяє лише те, що справді показує, тож порожній довідник —
// «Команда ще формується», а не вигадані ціни чи вільні вікна.
export function BarbersEmpty() {
  return (
    <div className={SHELL}>
      <EmptyState
        title="Команда ще формується"
        description={BOOKING_OPENS_SOON_TEXT}
        action={
          <ActionLink href="/" variant="secondary" className="mt-2">
            На головну
          </ActionLink>
        }
      />
    </div>
  );
}
