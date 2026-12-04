'use client';

import { useState } from 'react';
import { Button, Toast, ToastViewport } from '@fade/ui';

/** Тост зникає сам через 4 с і закривається кнопкою. */
export function ToastDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button className="w-full" onClick={() => setOpen(true)}>
        Показати тост
      </Button>
      <p className="mt-3 text-caption text-fg-muted">Тост зникає сам через 4 с; закривається кнопкою.</p>
      {open ? (
        <ToastViewport>
          <Toast
            tone="success"
            title="Запис підтверджено"
            description="Нагадаємо за 2 години."
            duration={4000}
            onClose={() => setOpen(false)}
          />
        </ToastViewport>
      ) : null}
    </>
  );
}
