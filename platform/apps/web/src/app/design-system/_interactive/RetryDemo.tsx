'use client';

import { useState } from 'react';
import { AlertBanner, Button } from '@fade/ui';

/** Помилка повторює той самий запит і переходить у success. */
export function RetryDemo() {
  const [phase, setPhase] = useState<'error' | 'loading' | 'success'>('error');

  if (phase === 'success') {
    return (
      <div className="flex flex-col items-start gap-3">
        <AlertBanner tone="success" title="Розклад завантажено" description="Коротке підтвердження результату." />
        <Button variant="ghost" onClick={() => setPhase('error')}>
          Показати помилку знову
        </Button>
      </div>
    );
  }

  return (
    <AlertBanner
      tone="error"
      title="Не вдалося завантажити розклад"
      description="Перевірте з’єднання та спробуйте ще раз."
      action={{
        label: 'Спробувати ще раз',
        loading: phase === 'loading',
        onClick: () => {
          setPhase('loading');
          window.setTimeout(() => setPhase('success'), 700);
        },
      }}
    />
  );
}
