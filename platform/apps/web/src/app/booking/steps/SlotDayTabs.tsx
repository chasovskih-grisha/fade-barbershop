import type { DayOption } from '../useBookingFlow';

interface SlotDayTabsProps {
  days: DayOption[];
  date: string;
  onDate: (date: string) => void;
}

export function SlotDayTabs({ days, date, onDate }: SlotDayTabsProps) {
  return (
    <fade-card-premium className="flex gap-2 overflow-x-auto pb-2 scrollbar-none [-webkit-overflow-scrolling:touch]" role="tablist" aria-label="Дата візиту">
      {days.map((day) => (
        <button
          key={day.date}
          role="tab"
          aria-selected={day.date === date}
          onClick={() => onDate(day.date)}
          className={`whitespace-nowrap rounded-xl px-3 py-1 text-sm fade-card bg-surface-base border-border-default/40 hover:bg-surface/30 transition-colors ${day.date === date ? 'bg-accent/10 border-accent/40 text-accent font-semibold' : ''}`}
        >
          {`${day.label} ${day.date.slice(8)}.${day.date.slice(5, 7)}`}
        </button>
      ))}
    </fade-card-premium>
  );
}
