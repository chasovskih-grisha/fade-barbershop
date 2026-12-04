'use client';

import { useState } from 'react';
import { Button } from '@fade/ui';
import { formatRemaining } from '../deposit-payment';
import DepositOutcome from './DepositOutcome';
import { useDepositPayment } from './use-deposit-payment';
import { AlertBanner } from '@fade/ui';

interface Props {
  bookingId: string;
  amount: number;
  expiresAt: string;
  serverNow?: string;
  resumeToken?: string;
  onCaptured: () => void;
}

export default function PaymentStep({
  bookingId,
  amount,
  expiresAt,
  serverNow,
  resumeToken,
  onCaptured,
}: Props) {
  const { checking, pay, reconcile, remaining, status } = useDepositPayment({
    bookingId,
    expiresAt,
    ...(serverNow !== undefined ? { serverNow } : {}),
    ...(resumeToken !== undefined ? { resumeToken } : {}),
    onCaptured,
  });

  if (status === 'expired' || status === 'failed' || status === 'unknown') {
    return (
      <div data-testid="deposit-payment-step" className="flex flex-col items-center gap-4">
        <DepositOutcome kind={status} checking={checking} onCheck={() => void reconcile()} />
      </div>
    );
  }

  const paying = status === 'paying' || checking;

  return (
    <div data-testid="deposit-payment-step" className="flex flex-col items-center gap-4 text-center">
      <h2 className="font-display text-h4">Сплатити депозит</h2>
      <p className="text-fg-secondary">
        Крісло тримаємо ще{' '}
        <strong className="text-fg" data-testid="deposit-countdown">
          {formatRemaining(remaining)}
        </strong>
        . Після цього бронювання звільниться.
      </p>
      <p className="text-fg">Депозит: {amount} ₴</p>

      <Button loading={paying} onClick={pay}>
        {paying ? 'Сплачуємо...' : `Сплатити депозит ${amount} ₴`}
      </Button>

      {checking && (
        <AlertBanner tone="info" title="Перевірка статусу" description="Фахуємо платіж на сервері..." />
      )}

      {!checking && !paying && (
        <p className="text-sm text-fg-secondary">Кошти списуються лише після успішної оплати.</p>
      )}
    </div>
  );
}