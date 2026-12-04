import { Card, Button, SlotPicker, Skeleton } from '@fade/ui';
import type { AvailableSlotDto } from '../types';
import { EmptySlotsState } from './EmptySlotsState';
import { toSlot, selectedSlotId } from './slot-step-helpers';
import InstantBookingCard from './InstantBookingCard';

interface BodyProps {
  loading: boolean;
  error?: string | undefined;
  retrySlots?: (() => void) | undefined;
  slots: AvailableSlotDto[];
  selectedSlot: AvailableSlotDto | null;
  waitlist?:
    { entryId?: string; queuePosition?: number; estimatedWaitMinutes?: number } | undefined;
  onJoinWaitlist?: (() => void) | undefined;
  onCancelWaitlist?: (() => void) | undefined;
  onBack: () => void;
  onSelect: (slot: AvailableSlotDto) => void;
  instantSlot?: AvailableSlotDto | null | undefined;
  onInstantBook?: ((slot: AvailableSlotDto) => void) | undefined;
}

export function SlotStepBody({
  loading,
  error,
  retrySlots,
  slots,
  selectedSlot,
  waitlist,
  onJoinWaitlist,
  onCancelWaitlist,
  onBack,
  onSelect,
  instantSlot,
  onInstantBook,
}: BodyProps) {
  if (loading) {
    return (
      <div aria-busy="true">
        <Skeleton className="h-24" />
      </div>
    );
  }
  if (error) {
    return (
      <div className="flex flex-col items-start gap-2">
        <p className="text-fg-secondary">Не вдалося завантажити слоти.</p>
        <Button onClick={retrySlots}>Спробувати ще раз</Button>
      </div>
    );
  }
  if (slots.length === 0) {
    return (
      <EmptySlotsState
        waitlist={waitlist}
        onJoinWaitlist={onJoinWaitlist}
        onCancelWaitlist={onCancelWaitlist}
        onBack={onBack}
      />
    );
  }
  return (
    <>
      {instantSlot && onInstantBook && (
        <InstantBookingCard slot={instantSlot} onBook={onInstantBook} />
      )}
      <Card className="p-4">
        <SlotPicker
          slots={slots.map(toSlot)}
          value={selectedSlotId(slots, selectedSlot)}
          onChange={(id) => {
            const slot = slots[Number(id?.split('-')[1] ?? '-1')];
            if (slot) onSelect(slot);
          }}
        />
      </Card>
    </>
  );
}
