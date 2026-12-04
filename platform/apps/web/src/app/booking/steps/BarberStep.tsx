import { useState } from 'react';
import { Button, Skeleton } from '@fade/ui';
import type { BarberDto } from '../types';
import { BarberCard } from './BarberCard';

interface Props {
  barbers: BarberDto[];
  loading?: boolean;
  error?: string;
  onBack: () => void;
  onSelect: (id: string) => void;
  retryBarbers?: () => void;
}

/** Екран 2 (booking-flow.md:114): «Будь-який барбер» перша опція (id '' = any). */
export default function BarberStep({
  barbers,
  loading = false,
  error,
  onBack,
  onSelect,
  retryBarbers,
}: Props) {
  // null = нічого не обрано; '' = «Будь-який барбер» (валідний вибір).
  const [selected, setSelected] = useState<string | null>(null);
  if (loading) {
    return (
      <div className="flex flex-col gap-3" aria-busy="true">
        <Skeleton className="h-12 w-48" />
        <Skeleton className="h-20" />
        <Skeleton className="h-20" />
      </div>
    );
  }
  if (error) {
    return (
      <div
        className="flex flex-col items-start gap-3 rounded-card border border-line bg-surface-raised p-5"
        role="alert"
      >
        <p className="text-fg-secondary">Не вдалося завантажить барберів.</p>
        <Button onClick={retryBarbers}>Спробувати ще раз</Button>
      </div>
    );
  }
  return (
    <section className="flex flex-col gap-5">
      <Button variant="ghost" onClick={onBack} className="self-start">
        ← Повернутись
      </Button>
      <header className="flex flex-col gap-1">
        <h2 className="font-display text-h4 text-fg">Оберіть барбера</h2>
        <p className="text-body-s text-fg-secondary">
          Конкретного майстра або будь-якого — підберемо вільного на ваш час.
        </p>
      </header>
      {barbers.length <= 1 && (
        <div className="flex flex-col items-start gap-2 rounded-card border border-line bg-surface-raised p-5">
          <p className="text-fg-secondary">У цій локації барберів ще немає.</p>
          <Button variant="secondary" onClick={onBack}>
            Повернутись до послуг
          </Button>
        </div>
      )}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {barbers.map((b) => (
          <BarberCard
            key={b.id || 'any'}
            barber={b}
            selected={selected === b.id}
            onChoose={setSelected}
          />
        ))}
      </div>
      <Button
        className="w-full sm:w-auto sm:self-end"
        disabled={selected === null}
        onClick={() => onSelect(selected ?? '')}
      >
        Далі
      </Button>
    </section>
  );
}
