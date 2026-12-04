import type { AvailableSlotDto } from '../types';
import type { DayOption } from '../dateStrip';
import type { AvailabilityGridData } from '../useAvailabilityGrid';

export interface SlotStepProps {
  slots: AvailableSlotDto[];
  days: DayOption[];
  date: string;
  loading?: boolean;
  error?: string;
  selectedSlot: AvailableSlotDto | null;
  onDate: (date: string) => void;
  onSelect: (slot: AvailableSlotDto) => void;
  onBack: () => void;
  onNext: () => void;
  onJoinWaitlist?: () => void;
  onCancelWaitlist?: () => void;
  waitlist?: { entryId?: string; queuePosition?: number; estimatedWaitMinutes?: number };
  retrySlots?: () => void;
  instantSlot?: AvailableSlotDto | null;
  onInstantBook?: (slot: AvailableSlotDto) => void;
  /** Сітка всіх 14 днів; без неї лишається стрічка дат + слоти одного дня. */
  availability?: AvailabilityGridData | null;
  onPick?: (date: string, slot: AvailableSlotDto) => void;
}

export type SlotDayViewProps = Pick<
  SlotStepProps,
  | 'slots'
  | 'days'
  | 'date'
  | 'loading'
  | 'error'
  | 'selectedSlot'
  | 'onDate'
  | 'onSelect'
  | 'onBack'
  | 'onJoinWaitlist'
  | 'onCancelWaitlist'
  | 'waitlist'
  | 'retrySlots'
  | 'instantSlot'
  | 'onInstantBook'
>;
