'use client';

// Поле «Промокод» екрана підтвердження (DSC-WEB-01…03, T-090c): валідація
// миттєва й ніколи не блокує запис — недійсний код лише показує текст від
// сервера (нечутливість до регістру та пробілів — на боці `normalizePromoCode`).
import { useEffect, useRef, useState } from 'react';
import { TextField } from '@fade/ui';
import { validatePromoCode } from '../bookingApi';

const DEBOUNCE_MS = 400;

interface Props {
  value: string;
  onChange: (code: string) => void;
  serviceId?: string;
  clientId?: string;
}

export default function PromoCodeField({ value, onChange, serviceId, clientId = '' }: Props) {
  const [message, setMessage] = useState<string>();
  const [valid, setValid] = useState<boolean | null>(null);
  const [checking, setChecking] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    const raw = value.trim();
    clearTimeout(timer.current);
    if (!raw) {
      setValid(null);
      setMessage(undefined);
      setChecking(false);
      return;
    }
    setChecking(true);
    timer.current = setTimeout(() => {
      validatePromoCode(raw, clientId, serviceId)
        .then((verdict) => {
          setValid(verdict.valid);
          setMessage(verdict.message);
        })
        .catch(() => {
          setValid(null);
          setMessage('Не вдалося перевірити код. Спробуйте ще раз.');
        })
        .finally(() => setChecking(false));
    }, DEBOUNCE_MS);
    return () => clearTimeout(timer.current);
  }, [value, clientId, serviceId]);

  return (
    <div className="flex flex-col gap-1">
      <TextField
        label="Промокод"
        placeholder="Наприклад, SUMMER25"
        autoComplete="off"
        autoCapitalize="characters"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        {...(valid === false && message ? { error: message } : {})}
      />
      {checking ? <p className="text-caption text-fg-muted">Перевіряємо код…</p> : null}
      {valid === true && message ? (
        <p className="text-caption text-semantic-success">{message}</p>
      ) : null}
    </div>
  );
}
