'use client';

// Пін читання вголос на телефонному записі (T-4713a §6.2 → T-4713b): факти,
// які вже вибрано, лишаються під шапкою, поки оператор гортає сітку слотів.
// Пін нічого не зберігає і не надсилає — він віддзеркалює поля форми.

interface PhonePinProps {
  /** Верифікований номер — факт клієнта, видимий одразу. */
  phone: string;
  locationName?: string | undefined;
  barberName?: string | undefined;
  /** Готовий факт «коли» з `whenFact`; без обраного слота — undefined. */
  when?: string | undefined;
  onChangeClient: () => void;
}

export function PhonePin({ phone, locationName, barberName, when, onChangeClient }: PhonePinProps) {
  return (
    <section
      aria-label="Запис для клієнта"
      className="sticky top-0 z-10 mb-4 rounded-card border border-line bg-surface-raised p-3 text-sm"
    >
      <p className="font-medium">
        <button
          type="button"
          className="underline"
          onClick={onChangeClient}
          aria-label={`Змінити клієнта, ${phone}`}
        >
          {phone}
        </button>
      </p>
      <p className="flex flex-wrap gap-x-3 text-fg-secondary">
        {locationName ? (
          <span>
            {locationName}{' '}
            <button type="button" className="underline" onClick={() => focusField('locationId')}>
              Змінити локацію
            </button>
          </span>
        ) : null}
        {barberName ? (
          <span>
            {barberName}{' '}
            <button type="button" className="underline" onClick={() => focusField('barberId')}>
              Змінити барбера
            </button>
          </span>
        ) : null}
      </p>
      {when ? <p className="text-fg">{when}</p> : null}
      <p role="status" className="sr-only">
        {when ? `Обрано ${when.replace(/^[^\d]*/, '')}` : ''}
      </p>
    </section>
  );
}

function focusField(id: string): void {
  document.getElementById(id)?.focus();
}
