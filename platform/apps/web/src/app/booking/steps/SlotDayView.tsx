import { SlotDayTabs } from './SlotDayTabs';
import { SlotStepBody } from './SlotStepBody';
import type { SlotDayViewProps } from './slot-step-props';

/** Фолбек екрана 3: стрічка дат + слоти одного дня (партія, старі пропси). */
export function SlotDayView(props: SlotDayViewProps) {
  return (
    <>
      <div className="rounded-card border border-line bg-surface-raised p-2">
        <SlotDayTabs days={props.days} date={props.date} onDate={props.onDate} />
      </div>
      <SlotStepBody
        loading={props.loading ?? false}
        error={props.error}
        retrySlots={props.retrySlots}
        slots={props.slots}
        selectedSlot={props.selectedSlot}
        waitlist={props.waitlist}
        onJoinWaitlist={props.onJoinWaitlist}
        onCancelWaitlist={props.onCancelWaitlist}
        onBack={props.onBack}
        onSelect={props.onSelect}
        instantSlot={props.instantSlot}
        onInstantBook={props.onInstantBook}
      />
    </>
  );
}
