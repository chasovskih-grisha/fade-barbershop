import { Button } from '@fade/ui';
import { AvailabilityGrid } from './AvailabilityGrid';
import InstantBookingCard from './InstantBookingCard';
import { SlotDayView } from './SlotDayView';
import type { SlotStepProps } from './slot-step-props';

/** Екран 3 (booking-flow.md): сітка вільних вікон на 14 днів; без даних сітки —
 * стрічка дат + слоти одного дня; ∅ «На цю дату слотів немає». */
export default function SlotStep(props: SlotStepProps) {
  const grid = props.availability && props.onPick ? props.availability : null;
  return (
    <section className="flex flex-col gap-5">
      <Button variant="ghost" onClick={props.onBack} className="self-start">
        ← Повернутись
      </Button>
      <header className="flex flex-col gap-1">
        <h2 className="font-display text-h4 text-fg">Оберіть слот</h2>
        <p className="text-body-s text-fg-secondary">
          Вільні 15-хвилинні вікна на найближчі два тижні.
        </p>
      </header>
      {grid && props.onPick ? (
        <>
          {props.instantSlot && props.onInstantBook && (
            <InstantBookingCard slot={props.instantSlot} onBook={props.onInstantBook} />
          )}
          <AvailabilityGrid
            days={props.days}
            byDate={grid.byDate}
            date={props.date}
            selectedSlot={props.selectedSlot}
            loading={grid.loading}
            error={grid.error}
            updatedAt={grid.updatedAt}
            onRefresh={grid.refresh}
            onPick={props.onPick}
          />
        </>
      ) : (
        <SlotDayView {...props} />
      )}
      <Button
        className="w-full sm:w-auto sm:self-end"
        disabled={!props.selectedSlot}
        onClick={props.onNext}
      >
        Далі
      </Button>
    </section>
  );
}
