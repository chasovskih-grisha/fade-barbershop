import { BarberFilterPill } from './BarberFilterPill';

// Одна студія з мережі або вся мережа. Рядок з'являється лише тоді, коли
// студій справді більше однієї (T-4852a).
export function BarberStudioFilter({
  studios,
  activeStudio,
  onChange,
}: {
  studios: Array<{ code: string; name: string }>;
  activeStudio: string;
  onChange: (code: string) => void;
}) {
  if (studios.length <= 1) return null;

  return (
    <div
      className="flex flex-wrap items-center gap-2.5"
      role="group"
      aria-label="Фільтр за студією"
    >
      <BarberFilterPill active={activeStudio === 'all'} onClick={() => onChange('all')}>
        Усі студії
      </BarberFilterPill>
      {studios.map((studio) => (
        <BarberFilterPill
          key={studio.code}
          active={activeStudio === studio.code}
          onClick={() => onChange(studio.code)}
        >
          {studio.name}
        </BarberFilterPill>
      ))}
    </div>
  );
}
