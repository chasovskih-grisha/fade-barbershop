'use client';

import { useState } from 'react';
import { Button, Card, TextField } from '@fade/ui';
import { DEFAULT_NOMINALS, formatHryvnia, isNominalValid } from '@/lib/gift/certificate';

/** Три кроки «як це працює» — GFT-WEB-01. */
const STEPS = [
  'Обери номінал сертифіката',
  'Оплати карткою — логін не потрібен',
  'Отримай код одразу на екрані',
];

export interface GiftPurchase {
  nominal: number;
  /** Купує той, хто платить; отримувач може бути іншим (GFT-007). */
  phone: string;
}

/**
 * Купівля сертифіката на публічній сторінці (GFT-WEB-01/02).
 *
 * Логіну немає: покупець лишає телефон, і саме на нього піде код. Кнопка
 * неактивна, доки немає і номіналу, і телефону — інакше оплата пішла б без
 * адреси доставки коду.
 */
export function GiftNominalPicker({
  nominals = DEFAULT_NOMINALS,
  onPurchase,
}: {
  nominals?: number[];
  onPurchase?: (purchase: GiftPurchase) => void;
}) {
  const [nominal, setNominal] = useState<number | null>(null);
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<string | null>(null);

  const ready = nominal !== null && isNominalValid(nominal, nominals) && phone.trim().length > 0;

  const submit = () => {
    if (!ready || nominal === null) return;
    if (!isNominalValid(nominal, nominals)) {
      setError('Цього номіналу немає в налаштуваннях');
      return;
    }
    setError(null);
    onPurchase?.({ nominal, phone: phone.trim() });
  };

  return (
    <Card>
      <h1>Подарунковий сертифікат</h1>
      <p>Сертифікат оплачує послуги в будь-якому барбершопі мережі.</p>

      <ol>
        {STEPS.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>

      <fieldset>
        <legend>Номінал</legend>
        {nominals.map((value) => (
          <label key={value}>
            <input
              type="radio"
              name="gift-nominal"
              value={value}
              aria-label={formatHryvnia(value)}
              checked={nominal === value}
              onChange={() => setNominal(value)}
            />
            {formatHryvnia(value)}
          </label>
        ))}
      </fieldset>

      <TextField
        label="Телефон покупця"
        value={phone}
        onChange={(event) => setPhone(event.target.value)}
        placeholder="+380"
      />

      {error ? <p role="alert">{error}</p> : null}

      <Button onClick={submit} disabled={!ready}>
        Купити
      </Button>
    </Card>
  );
}
